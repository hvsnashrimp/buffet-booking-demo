<?php

test('email-based password reset is unavailable for the shared account', function () {
    $this->get('/forgot-password')->assertNotFound();
    $this->get('/reset-password/invalid-token')->assertNotFound();
    $this->post('/forgot-password')->assertNotFound();
});
