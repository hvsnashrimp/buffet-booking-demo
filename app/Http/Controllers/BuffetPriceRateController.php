<?php

namespace App\Http\Controllers;

use App\Models\BuffetPriceRate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BuffetPriceRateController extends Controller
{
    public function index(): Response
    {
        $rates = BuffetPriceRate::query()
            ->whereIn('category', BuffetPriceRate::FIXED_PRICE_CATEGORIES)
            ->get(['category', 'adult_price', 'children_price'])
            ->keyBy('category');

        return Inertia::render('buffet-prices/index', [
            'rates' => collect(BuffetPriceRate::FIXED_PRICE_CATEGORIES)
                ->mapWithKeys(fn (string $category): array => [
                    $category => [
                        'adult_price' => $rates->get($category)?->adult_price,
                        'children_price' => $rates->get($category)?->children_price,
                    ],
                ])
                ->all(),
        ]);
    }

    public function update(Request $request, string $category): RedirectResponse
    {
        abort_unless(in_array($category, BuffetPriceRate::FIXED_PRICE_CATEGORIES, true), 404);

        $validated = $request->validate([
            'adult_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'children_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
        ]);

        BuffetPriceRate::query()
            ->where('category', $category)
            ->firstOrFail()
            ->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Buffet prices updated.']);

        return back();
    }
}
