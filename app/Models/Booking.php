<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Booking extends Model
{
    /** @use HasFactory<\Database\Factories\BookingFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'customer_name',
        'phone',
        'starts_at',
        'guest_count',
        'package',
        'payment_status',
        'notes',
        'salesperson_name',
    ];

    /**
     * @return HasMany<BookingEdit, $this>
     */
    public function edits(): HasMany
    {
        return $this->hasMany(BookingEdit::class);
    }

}
