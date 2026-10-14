<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UiGalleryTest extends TestCase
{
    use RefreshDatabase;

    public function test_gallery_lists_available_components_and_opens_their_pages(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/ui')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('ui/Index')
            ->where('components', fn ($components) => $components->contains('button')
                && $components->contains('table')
                && ! $components->contains('bubble')
                && ! $components->contains('message')
                && ! $components->contains('message-scroller')));

        $this->get('/ui/button')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('ui/Component')
            ->where('component', 'button')
            ->etc());

        $this->get('/ui/unknown-component')->assertNotFound();
        $this->get('/ui/bubble')->assertNotFound();
        $this->get('/ui/message')->assertNotFound();
        $this->get('/ui/message-scroller')->assertNotFound();
    }

    public function test_gallery_requires_authentication(): void
    {
        $this->get('/ui')->assertRedirect(route('login'));
        $this->get('/ui/button')->assertRedirect(route('login'));
    }
}
