<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BookingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    /**
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    public function rules(): array
    {
        /** @var list<array{value: string, label: string}> $paymentStatuses */
        $paymentStatuses = config('booking.payment_statuses', []);

        return [
            'customer_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'starts_at' => ['required', 'date_format:Y-m-d\TH:i'],
            'guest_count' => ['required', 'integer', 'min:1', 'max:500'],
            'package' => ['required', 'string', 'max:255'],
            'payment_status' => ['required', 'string', Rule::in(array_column($paymentStatuses, 'value'))],
            'notes' => ['nullable', 'string', 'max:5000'],
            'salesperson_name' => ['required', 'string', Rule::exists('salespeople', 'name')->where('is_active', true)],
        ];
    }
}
