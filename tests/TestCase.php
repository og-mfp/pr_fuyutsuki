<?php

namespace Tests;

use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['cache.default' => 'array']);
        $this->isolateInstallationStorage();
    }

    protected function installationOwner(): User
    {
        $user = User::factory()->create();
        $user->groups()->attach(Group::where('slug', 'owner')->firstOrFail());
        DB::table('installation_metadata')->insert(['id' => 1, 'installed_at' => now(), 'owner_id' => $user->id]);

        return $user;
    }

    protected function privilegedUser(): User
    {
        $user = User::factory()->create();
        $group = Group::create(['name' => 'Test access', 'slug' => 'test-access-'.$user->id]);
        $group->permissions()->attach(Permission::whereIn('slug', Permission::catalogSlugs())->pluck('id'));
        $user->groups()->attach($group);

        return $user;
    }

    protected function isolateInstallationStorage(): void
    {
        $path = storage_path('framework/testing');
        $this->app->useStoragePath($path);
        foreach (['app/private', 'framework'] as $directory) {
            if (! is_dir($path.'/'.$directory)) {
                mkdir($path.'/'.$directory, 0777, true);
            }
        }
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
