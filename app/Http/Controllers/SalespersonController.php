<?php

namespace App\Http\Controllers;

use App\Models\Salesperson;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SalespersonController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('salespeople/index', [
            'salespeople' => Salesperson::query()
                ->orderByDesc('is_active')
                ->orderBy('name')
                ->get(['id', 'name', 'is_active']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $normalizedName = Str::lower(trim((string) $value));

                    if (Salesperson::query()->where('normalized_name', $normalizedName)->exists()) {
                        $fail('A salesperson with this name has already been added.');
                    }
                },
            ],
        ]);

        $name = trim($validated['name']);
        $normalizedName = Str::lower($name);

        Salesperson::create([
            'name' => $name,
            'normalized_name' => $normalizedName,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Salesperson added.']);

        return back();
    }

    public function update(Request $request, Salesperson $salesperson): RedirectResponse
    {
        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $salesperson->update([
            'is_active' => $validated['is_active'],
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Salesperson updated.']);

        return to_route('salespeople.index');
    }
}
