<?php

namespace App\Models;

use Database\Factories\BuffetPriceRateFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['category', 'adult_price', 'children_price'])]
class BuffetPriceRate extends Model
{
    public const array FIXED_PRICE_CATEGORIES = ['early_bird', 'normal', 'walk_in'];

    /**
     * @use HasFactory<BuffetPriceRateFactory>
     */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'adult_price' => 'decimal:2',
            'children_price' => 'decimal:2',
        ];
    }
}
