<?php

namespace App\Http\Controllers;

use App\Http\Requests\SalespersonRequest;
use App\Models\Salesperson;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SalespersonController extends Controller
{
    public function store(SalespersonRequest $request): RedirectResponse
    {
        $name = (string) $request->validated('name');
        $normalizedName = Str::lower($name);
        $salesperson = Salesperson::query()
            ->where('normalized_name', $normalizedName)
            ->first();

        if ($salesperson?->is_active) {
            throw ValidationException::withMessages([
                'name' => 'This salesperson is already on the list.',
            ]);
        }

        $salesperson ??= new Salesperson();
        $salesperson->name = $name;
        $salesperson->normalized_name = $normalizedName;
        $salesperson->is_active = true;
        $salesperson->save();

        return back();
    }

    public function destroy(Salesperson $salesperson): RedirectResponse
    {
        abort_unless($salesperson->is_active, 404);

        $salesperson->is_active = false;
        $salesperson->save();

        return back();
    }
}
