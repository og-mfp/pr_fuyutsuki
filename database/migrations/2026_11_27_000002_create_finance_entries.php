<?php

use App\Models\Group;
use App\Models\Permission;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('finance_entries', function (Blueprint $table) {
            $table->id();
            $table->string('type', 7);
            $table->date('date')->index();
            $table->string('description');
            $table->unsignedBigInteger('amount_cents');
            $table->timestamps();
        });
        foreach (['view', 'create', 'update', 'delete', 'export'] as $action) {
            $permission = Permission::firstOrCreate(['slug' => 'finance.'.$action], ['name' => 'Finance '.ucfirst($action)]);
            $owner = Group::where('slug', 'owner')->first();
            if ($owner) {
                $owner->defaultRole()->permissions()->syncWithoutDetaching([$permission->id]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('finance_entries');
    }
};
