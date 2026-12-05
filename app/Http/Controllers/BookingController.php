<?php

namespace App\Http\Controllers;

use App\Models\Booking;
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
        return Inertia::render('bookings/index', [
            'bookings' => Booking::query()
                ->with('salesperson:id,name')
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
                    'buffet_date' => $booking->buffet_date?->toDateString(),
                    'salesperson' => [
                        'id' => $booking->salesperson->id,
                        'name' => $booking->salesperson->name,
                    ],
                ]),
            'salespeople' => Salesperson::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'today' => now()->toDateString(),
        ]);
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
            'buffet_date' => ['required', 'date'],
        ]);

        if ($validated['adult_count'] + $validated['children_count'] + $validated['infant_count'] < 1) {
            throw ValidationException::withMessages([
                'adult_count' => 'Add at least one guest to the booking.',
            ]);
        }

        Booking::create($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking added.']);

        return to_route('bookings.index');
    }
}
