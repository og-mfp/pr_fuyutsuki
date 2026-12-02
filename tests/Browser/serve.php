<?php

use App\Models\Group;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

// This server always creates an isolated database and storage tree, never the application's database.
require __DIR__.'/../../vendor/autoload.php';

$directory = sys_get_temp_dir().'/fuyutsuki-browser-'.bin2hex(random_bytes(6));
foreach (['app/private', 'framework/cache/data', 'framework/sessions', 'framework/views', 'logs'] as $path) {
    mkdir($directory.'/'.$path, 0700, true);
}
touch($directory.'/database.sqlite');

$environment = [
    'APP_ENV' => 'testing',
    'APP_DEBUG' => 'true',
    'APP_URL' => 'http://127.0.0.1:8765',
    'APP_KEY' => 'base64:'.base64_encode(random_bytes(32)),
    'APP_CONFIG_CACHE' => $directory.'/config.php',
    'DB_CONNECTION' => 'sqlite',
    'DB_DATABASE' => $directory.'/database.sqlite',
    'DB_URL' => '',
    'LARAVEL_STORAGE_PATH' => $directory,
    'CACHE_STORE' => 'array',
    'SESSION_DRIVER' => 'file',
    'SESSION_DOMAIN' => '',
    'SESSION_SECURE_COOKIE' => 'false',
    'MAIL_MAILER' => 'array',
    'QUEUE_CONNECTION' => 'sync',
];
foreach ($environment as $key => $value) {
    putenv($key.'='.$value);
    $_ENV[$key] = $_SERVER[$key] = $value;
}

$app = require __DIR__.'/../../bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();
$kernel->call('migrate', ['--force' => true]);
$user = User::factory()->create([
    'email' => 'catalog@example.test',
    'password' => Hash::make('catalog-test-password'),
]);
$user->groups()->attach(Group::where('slug', 'owner')->firstOrFail());
$standardUser = User::factory()->create([
    'email' => 'split-user@example.test',
    'password' => Hash::make('catalog-test-password'),
]);
$standardUser->groups()->attach(Group::where('slug', 'std-usr')->firstOrFail());
DB::table('installation_metadata')->insert(['id' => 1, 'owner_id' => $user->id, 'installed_at' => now()]);
passthru(PHP_BINARY.' -S 127.0.0.1:8765 -t public tests/Browser/router.php', $status);
exit($status);
