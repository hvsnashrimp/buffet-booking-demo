<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $salesperson_id
 * @property string $customer_name
 * @property string $customer_category
 * @property string|null $price_category
 * @property string $phone
 * @property Carbon|null $buffet_date
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['salesperson_id', 'customer_name', 'customer_category', 'price_category', 'phone', 'buffet_date'])]
class Booking extends Model
{
    /**
     * @return BelongsTo<Salesperson, $this>
     */
    public function salesperson(): BelongsTo
    {
        return $this->belongsTo(Salesperson::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'buffet_date' => 'date',
        ];
    }
}
