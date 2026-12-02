<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Foundation\Vite;
use Illuminate\Http\Request;

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path !== '/' && is_file(__DIR__.'/../../public'.$path)) {
    return false;
}

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
// Serve the isolated browser test storage rather than the developer's public disk.
if (preg_match('#^/storage/branding/[a-zA-Z0-9]+\.(?:png|jpg|jpeg|webp|ico)$#', $path)) {
    $file = $app->storagePath('app/public/'.substr($path, strlen('/storage/')));
    if (is_file($file)) {
        response()->file($file)->send();
        return true;
    }
}
// Ignore the developer's hot file without modifying it; smoke tests exercise built assets.
$app->make(Vite::class)->useHotFile($app->storagePath('browser-hot'));
$app->handleRequest(Request::capture());
