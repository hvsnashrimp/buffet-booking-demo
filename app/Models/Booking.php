<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $salesperson_id
 * @property int|null $edited_by_salesperson_id
 * @property string $customer_name
 * @property string $customer_category
 * @property string|null $price_category
 * @property string $phone
 * @property int $adult_count
 * @property int $children_count
 * @property int $infant_count
 * @property numeric-string|null $adult_price
 * @property numeric-string|null $children_price
 * @property numeric-string|null $infant_price
 * @property Carbon|null $buffet_date
 * @property string|null $table_number
 * @property numeric-string $deposit_amount_received
 * @property numeric-string $balance_amount_received
 * @property string $payment_status
 * @property string|null $receipt_number
 * @property string|null $voucher_number
 * @property string|null $remarks
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['salesperson_id', 'customer_name', 'customer_category', 'price_category', 'phone', 'adult_count', 'children_count', 'infant_count', 'adult_price', 'children_price', 'infant_price', 'buffet_date', 'table_number', 'payment_status', 'deposit_amount_received', 'balance_amount_received', 'receipt_number', 'voucher_number', 'remarks'])]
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
     * @return BelongsTo<Salesperson, $this>
     */
    public function editedBy(): BelongsTo
    {
        return $this->belongsTo(Salesperson::class, 'edited_by_salesperson_id');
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
            'adult_count' => 'integer',
            'children_count' => 'integer',
            'infant_count' => 'integer',
            'adult_price' => 'decimal:2',
            'children_price' => 'decimal:2',
            'infant_price' => 'decimal:2',
            'deposit_amount_received' => 'decimal:2',
            'balance_amount_received' => 'decimal:2',
        ];
    }
}
