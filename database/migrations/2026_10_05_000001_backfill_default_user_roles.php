<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        User::doesntHave('roles')->each(
            fn (User $user) => $user->assignRole('member'),
        );
    }

    public function down(): void
    {
        // Preserve role changes made after deployment.
    }
};
