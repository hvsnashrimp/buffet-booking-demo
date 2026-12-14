<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\BuffetPriceRate;
use App\Models\Salesperson;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(): Response
    {
        $totalAmountExpression = 'CASE WHEN adult_price IS NULL OR children_price IS NULL OR infant_price IS NULL THEN NULL ELSE adult_count * adult_price + children_count * children_price + infant_count * infant_price END';

        return Inertia::render('bookings/index', [
            'bookings' => Booking::query()
                ->with(['salesperson:id,name', 'editedBy:id,name'])
                ->selectRaw("*, {$totalAmountExpression} AS total_amount")
                ->orderByDesc('buffet_date')
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Booking $booking): array => [
                    'id' => $booking->id,
                    'table_number' => $booking->table_number,
                    'customer_name' => $booking->customer_name,
                    'customer_category' => $booking->customer_category,
                    'price_category' => $booking->price_category,
                    'phone' => $booking->phone,
                    'adult_count' => $booking->adult_count,
                    'children_count' => $booking->children_count,
                    'infant_count' => $booking->infant_count,
                    'adult_price' => $booking->adult_price,
                    'children_price' => $booking->children_price,
                    'infant_price' => $booking->infant_price,
                    'total_amount' => $booking->getAttribute('total_amount') === null
                        ? null
                        : (string) $booking->getAttribute('total_amount'),
                    'buffet_date' => $booking->buffet_date?->toDateString(),
                    'payment_status' => $booking->payment_status,
                    'deposit_amount_received' => $booking->deposit_amount_received,
                    'balance_amount_received' => $booking->balance_amount_received,
                    'receipt_number' => $booking->receipt_number,
                    'voucher_number' => $booking->voucher_number,
                    'remarks' => $booking->remarks,
                    'edited_by' => $booking->editedBy === null
                        ? null
                        : [
                            'id' => $booking->editedBy->id,
                            'name' => $booking->editedBy->name,
                        ],
                    'salesperson' => [
                        'id' => $booking->salesperson->id,
                        'name' => $booking->salesperson->name,
                    ],
                ]),
            'totalAmount' => (string) Booking::query()
                ->selectRaw("COALESCE(SUM({$totalAmountExpression}), 0) AS total_amount")
                ->value('total_amount'),
            'pricedBookingCount' => Booking::query()
                ->whereNotNull('adult_price')
                ->whereNotNull('children_price')
                ->whereNotNull('infant_price')
                ->count(),
            'priceRates' => BuffetPriceRate::query()
                ->whereIn('category', BuffetPriceRate::FIXED_PRICE_CATEGORIES)
                ->get(['category', 'adult_price', 'children_price'])
                ->mapWithKeys(fn (BuffetPriceRate $rate): array => [
                    $rate->category => [
                        'adult_price' => $rate->adult_price,
                        'children_price' => $rate->children_price,
                    ],
                ])
                ->all(),
            'salespeople' => Salesperson::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'today' => now()->toDateString(),
        ]);
    }

    public function history(): Response
    {
        return Inertia::render('booking-history/index', [
            'histories' => DB::table('booking_edit_histories')
                ->join('bookings', 'bookings.id', '=', 'booking_edit_histories.booking_id')
                ->join('salespeople', 'salespeople.id', '=', 'booking_edit_histories.edited_by_salesperson_id')
                ->orderByDesc('booking_edit_histories.created_at')
                ->orderByDesc('booking_edit_histories.id')
                ->get([
                    'booking_edit_histories.id',
                    'booking_edit_histories.changed_fields',
                    'booking_edit_histories.created_at',
                    'bookings.id as booking_id',
                    'bookings.customer_name',
                    'bookings.buffet_date',
                    'bookings.table_number',
                    'salespeople.name as editor_name',
                ])
                ->map(function (object $history): array {
                    $decodedFields = json_decode(
                        (string) $history->changed_fields,
                        true,
                        flags: JSON_THROW_ON_ERROR,
                    );

                    if (! is_array($decodedFields) || ! array_is_list($decodedFields)) {
                        throw new \UnexpectedValueException('Stored booking edit history fields are invalid.');
                    }

                    $changedFields = [];

                    foreach ($decodedFields as $field) {
                        if (! is_string($field)) {
                            throw new \UnexpectedValueException('Stored booking edit history fields are invalid.');
                        }

                        $changedFields[] = $field;
                    }

                    return [
                        'id' => (int) $history->id,
                        'changed_fields' => $changedFields,
                        'edited_at' => $history->created_at,
                        'booking_id' => (int) $history->booking_id,
                        'customer_name' => $history->customer_name,
                        'buffet_date' => $history->buffet_date,
                        'table_number' => $history->table_number,
                        'editor_name' => $history->editor_name,
                    ];
                })
                ->all(),
        ]);
    }

    public function update(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $this->validateBooking($request, $booking);
        $validatedEditor = $request->validate([
            'edited_by_salesperson_id' => [
                'required',
                'integer',
                Rule::exists('salespeople', 'id')->where('is_active', true),
            ],
        ]);

        DB::transaction(function () use ($booking, $validated, $validatedEditor): void {
            $booking->fill($validated);
            $changedFields = array_keys($booking->getDirty());

            if ($changedFields === []) {
                return;
            }

            $booking->edited_by_salesperson_id = (int) $validatedEditor['edited_by_salesperson_id'];

            if (! $booking->save()) {
                throw new \RuntimeException('Booking changes could not be saved.');
            }

            $timestamp = now();

            DB::table('booking_edit_histories')->insert([
                'booking_id' => $booking->id,
                'edited_by_salesperson_id' => $booking->edited_by_salesperson_id,
                'changed_fields' => json_encode($changedFields, JSON_THROW_ON_ERROR),
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking updated.']);

        return to_route('bookings.index');
    }

    public function destroy(Booking $booking): RedirectResponse
    {
        if (! $booking->delete()) {
            throw new \RuntimeException('Booking could not be deleted.');
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking deleted.']);

        return to_route('bookings.index');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateBooking($request);

        Booking::create($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking added.']);

        return to_route('bookings.index');
    }

    /**
     * @return array{
     *     salesperson_id: int|string,
     *     customer_name: string,
     *     customer_category: string,
     *     price_category: string,
     *     phone: string,
     *     adult_count: int|string,
     *     children_count: int|string,
     *     infant_count: int|string,
     *     adult_price: int|float|string,
     *     children_price: int|float|string,
     *     infant_price: int|float|string,
     *     buffet_date: string,
     *     table_number?: string|null,
     *     payment_status: string,
     *     deposit_amount_received: int|float|string,
     *     balance_amount_received: int|float|string,
     *     receipt_number?: string|null,
     *     voucher_number?: string|null,
     *     remarks?: string|null
     * }
     */
    private function validateBooking(Request $request, ?Booking $booking = null): array
    {
        $salespersonRule = Rule::exists('salespeople', 'id');

        if ($booking === null) {
            $salespersonRule->where('is_active', true);
        } else {
            $salespersonRule->where(function (Builder $query) use ($booking): void {
                $query->where('is_active', true)
                    ->orWhere('id', $booking->salesperson_id);
            });
        }

        $validated = $request->validate([
            'salesperson_id' => ['required', $salespersonRule],
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_category' => ['required', Rule::in(['government', 'corporate', 'personal'])],
            'price_category' => ['required', Rule::in(['early_bird', 'normal', 'walk_in', 'entertainment', 'seminar', 'others'])],
            'phone' => ['required', 'string', 'max:50'],
            'adult_count' => ['required', 'integer', 'min:0', 'max:65535'],
            'children_count' => ['required', 'integer', 'min:0', 'max:65535'],
            'infant_count' => ['required', 'integer', 'min:0', 'max:65535'],
            'adult_price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'children_price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'infant_price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'buffet_date' => ['required', 'date'],
            'table_number' => ['nullable', 'string', 'max:100'],
            'payment_status' => ['required', Rule::in(['paid', 'unpaid'])],
            'deposit_amount_received' => ['required', 'numeric', 'min:0', 'max:99999999999999.99'],
            'balance_amount_received' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                'numeric',
                'min:0',
                'max:99999999999999.99',
            ],
            'receipt_number' => ['nullable', 'string', 'max:100'],
            'voucher_number' => ['nullable', 'string', 'max:100'],
            'remarks' => ['nullable', 'string', 'max:5000'],
        ]);
        $validated['customer_name'] = $this->capitalizeNameParts(
            trim($validated['customer_name']),
        );

        if ($validated['adult_count'] + $validated['children_count'] + $validated['infant_count'] < 1) {
            throw ValidationException::withMessages([
                'adult_count' => 'Add at least one guest to the booking.',
            ]);
        }

        $totalAmountInCents = $this->calculateTotalAmountInCents(
            (int) $validated['adult_count'],
            (int) $validated['children_count'],
            (int) $validated['infant_count'],
            (string) $validated['adult_price'],
            (string) $validated['children_price'],
            (string) $validated['infant_price'],
        );
        $amountsReceivedInCents = $this->amountInCents((string) $validated['deposit_amount_received'])
            + $this->amountInCents((string) ($validated['balance_amount_received'] ?? '0.00'));

        $this->validatePaymentAmounts(
            (string) $validated['payment_status'],
            $totalAmountInCents,
            $amountsReceivedInCents,
        );

        $validated['balance_amount_received'] ??= '0.00';

        return $validated;
    }

    private function capitalizeNameParts(string $name): string
    {
        $capitalizedName = preg_replace_callback(
            '/(^|[^\p{L}])(\p{L})/u',
            static fn (array $matches): string => $matches[1].mb_strtoupper($matches[2]),
            $name,
        );

        if ($capitalizedName === null) {
            throw new \RuntimeException('Guest name could not be formatted.');
        }

        return $capitalizedName;
    }

    private function calculateTotalAmountInCents(
        int $adultCount,
        int $childrenCount,
        int $infantCount,
        string|int|float $adultPrice,
        string|int|float $childrenPrice,
        string|int|float $infantPrice,
    ): int {
        return $adultCount * $this->amountInCents($adultPrice)
            + $childrenCount * $this->amountInCents($childrenPrice)
            + $infantCount * $this->amountInCents($infantPrice);
    }

    private function amountInCents(string|int|float $amount): int
    {
        return (int) round((float) $amount * 100);
    }

    private function validatePaymentAmounts(
        string $paymentStatus,
        int $totalAmountInCents,
        int $amountsReceivedInCents,
    ): void {
        if ($amountsReceivedInCents > $totalAmountInCents) {
            throw ValidationException::withMessages([
                'deposit_amount_received' => 'Amounts received cannot exceed the booking total.',
            ]);
        }

        if ($paymentStatus === 'paid' && $amountsReceivedInCents !== $totalAmountInCents) {
            throw ValidationException::withMessages([
                'deposit_amount_received' => 'The amount received must equal the booking total when marked paid.',
            ]);
        }

        if (
            $paymentStatus === 'unpaid'
            && $totalAmountInCents > 0
            && $amountsReceivedInCents === $totalAmountInCents
        ) {
            throw ValidationException::withMessages([
                'payment_status' => 'The booking total is fully received. Mark this booking as paid.',
            ]);
        }
    }
}
