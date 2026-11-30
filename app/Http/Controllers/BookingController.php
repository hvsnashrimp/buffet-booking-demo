<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookingRequest;
use App\Models\Booking;
use App\Models\Salesperson;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('bookings/index', [
            'bookings' => Booking::query()
                ->orderByDesc('starts_at')
                ->paginate(20)
                ->withQueryString(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('bookings/form', [
            'booking' => null,
            'salespeople' => Salesperson::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'paymentStatuses' => config('booking.payment_statuses'),
        ]);
    }

    public function store(BookingRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $validated['starts_at'] = str_replace('T', ' ', $validated['starts_at']).':00';
        $booking = Booking::query()->create($validated);

        return to_route('bookings.show', $booking);
    }

    public function show(Booking $booking): Response
    {
        return Inertia::render('bookings/show', [
            'booking' => $booking->load([
                'edits' => fn ($query) => $query->orderByDesc('edited_at'),
            ]),
        ]);
    }

    public function edit(Booking $booking): Response
    {
        return Inertia::render('bookings/form', [
            'booking' => $booking,
            'salespeople' => Salesperson::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'paymentStatuses' => config('booking.payment_statuses'),
        ]);
    }

    public function update(BookingRequest $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validated();
        $editor = $validated['salesperson_name'];
        unset($validated['salesperson_name']);
        $validated['starts_at'] = str_replace('T', ' ', $validated['starts_at']).':00';

        DB::transaction(function () use ($booking, $editor, $validated): void {
            $booking->fill($validated);
            $dirtyFields = array_keys($booking->getDirty());

            if ($dirtyFields === []) {
                return;
            }

            $changes = [];

            foreach ($dirtyFields as $field) {
                $originalValue = $booking->getRawOriginal($field);
                $updatedValue = $booking->getAttribute($field);

                $changes[$field] = [
                    'from' => $originalValue,
                    'to' => $updatedValue,
                ];
            }

            $booking->save();
            $booking->edits()->create([
                'salesperson_name' => $editor,
                'changes' => $changes,
                'edited_at' => now(),
            ]);
        });

        return to_route('bookings.show', $booking);
    }
}
