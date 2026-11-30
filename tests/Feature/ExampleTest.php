<?php

test('the root route sends staff to bookings', function () {
    $response = $this->get(route('home'));

    $response->assertRedirect('/bookings');
});
