<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\BuffetPriceRate;
use App\Models\Salesperson;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
                ->with('salesperson:id,name')
                ->selectRaw("*, {$totalAmountExpression} AS total_amount")
                ->orderByDesc('buffet_date')
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Booking $booking): array => [
                    'id' => $booking->id,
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
                    'deposit_status' => $booking->deposit_status,
                    'balance_status' => $booking->balance_status,
                    'deposit_amount_received' => $booking->deposit_amount_received,
                    'balance_amount_received' => $booking->balance_amount_received,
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

    public function show(Booking $booking): Response
    {
        $totalAmountExpression = 'CASE WHEN adult_price IS NULL OR children_price IS NULL OR infant_price IS NULL THEN NULL ELSE adult_count * adult_price + children_count * children_price + infant_count * infant_price END';
        $booking = Booking::query()
            ->with('salesperson:id,name')
            ->selectRaw("*, {$totalAmountExpression} AS total_amount")
            ->findOrFail($booking->id);

        return Inertia::render('bookings/show', [
            'booking' => [
                'id' => $booking->id,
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
                'deposit_status' => $booking->deposit_status,
                'balance_status' => $booking->balance_status,
                'deposit_amount_received' => $booking->deposit_amount_received,
                'balance_amount_received' => $booking->balance_amount_received,
                'receipt_number' => $booking->receipt_number,
                'salesperson' => [
                    'id' => $booking->salesperson->id,
                    'name' => $booking->salesperson->name,
                ],
            ],
        ]);
    }

    public function updatePaymentDetails(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'payment_status' => ['required', Rule::in(['paid', 'unpaid'])],
            'deposit_status' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                Rule::in(['paid', 'unpaid']),
            ],
            'balance_status' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                Rule::in(['paid', 'unpaid']),
            ],
            'deposit_amount_received' => ['required', 'numeric', 'min:0', 'max:99999999999999.99'],
            'balance_amount_received' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                'numeric',
                'min:0',
                'max:99999999999999.99',
            ],
            'receipt_number' => ['nullable', 'string', 'max:100'],
        ]);

        $totalAmountInCents = $this->calculateTotalAmountInCents(
            $booking->adult_count,
            $booking->children_count,
            $booking->infant_count,
            $booking->adult_price ?? 0,
            $booking->children_price ?? 0,
            $booking->infant_price ?? 0,
        );
        $amountsReceivedInCents = $this->amountInCents((string) $validated['deposit_amount_received'])
            + $this->amountInCents((string) ($validated['balance_amount_received'] ?? '0.00'));

        $this->validatePaymentAmounts(
            (string) $validated['payment_status'],
            $totalAmountInCents,
            $amountsReceivedInCents,
        );

        if (
            $validated['payment_status'] === 'unpaid'
            && ($validated['deposit_status'] ?? null) === 'paid'
            && ($validated['balance_status'] ?? null) === 'paid'
        ) {
            throw ValidationException::withMessages([
                'payment_status' => 'Select Paid when both deposit and balance are paid.',
            ]);
        }

        $validated['deposit_status'] = $validated['payment_status'] === 'paid'
            ? 'paid'
            : (string) $validated['deposit_status'];
        $validated['balance_status'] = $validated['payment_status'] === 'paid'
            ? 'paid'
            : (string) $validated['balance_status'];
        $validated['balance_amount_received'] ??= '0.00';

        $booking->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Payment details updated.']);

        return to_route('bookings.show', $booking);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'salesperson_id' => [
                'required',
                Rule::exists('salespeople', 'id')->where('is_active', true),
            ],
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
            'payment_status' => ['required', Rule::in(['paid', 'unpaid'])],
            'deposit_status' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                Rule::in(['paid', 'unpaid']),
            ],
            'balance_status' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                Rule::in(['paid', 'unpaid']),
            ],
            'deposit_amount_received' => ['required', 'numeric', 'min:0', 'max:99999999999999.99'],
            'balance_amount_received' => [
                Rule::requiredIf($request->input('payment_status') === 'unpaid'),
                'numeric',
                'min:0',
                'max:99999999999999.99',
            ],
            'receipt_number' => ['nullable', 'string', 'max:100'],
        ]);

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

        if (
            $validated['payment_status'] === 'unpaid'
            && ($validated['deposit_status'] ?? null) === 'paid'
            && ($validated['balance_status'] ?? null) === 'paid'
        ) {
            throw ValidationException::withMessages([
                'payment_status' => 'Select Paid when both deposit and balance are paid.',
            ]);
        }

        $validated['deposit_status'] = $validated['payment_status'] === 'paid'
            ? 'paid'
            : (string) $validated['deposit_status'];
        $validated['balance_status'] = $validated['payment_status'] === 'paid'
            ? 'paid'
            : (string) $validated['balance_status'];
        $validated['balance_amount_received'] ??= '0.00';

        Booking::create($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking added.']);

        return to_route('bookings.index');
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
