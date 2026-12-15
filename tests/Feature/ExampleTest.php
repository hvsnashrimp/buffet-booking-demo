<?php

test('the root route sends users to the bookings page', function () {
    $response = $this->get(route('home'));

    $response->assertRedirect('/bookings');
});
