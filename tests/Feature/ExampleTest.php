<?php

test('the root route sends users to the dashboard', function () {
    $response = $this->get(route('home'));

    $response->assertRedirect('/dashboard');
});
