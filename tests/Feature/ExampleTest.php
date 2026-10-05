<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_redirects_to_first_time_setup_when_uninstalled()
    {
        $response = $this->get(route('home'));

        $response->assertRedirect(route('setup.create'));
    }
}
