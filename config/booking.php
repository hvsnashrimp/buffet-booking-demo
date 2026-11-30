<?php

return [
    'initial_salespeople' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('BOOKING_SALESPEOPLE', '')),
    ))),

    'payment_statuses' => [
        ['value' => 'not_paid', 'label' => 'Not paid'],
        ['value' => 'deposit_paid', 'label' => 'Deposit paid'],
        ['value' => 'paid', 'label' => 'Paid'],
    ],
];
