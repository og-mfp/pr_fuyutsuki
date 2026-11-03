<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class RecoverInstallationOwner extends Command
{
    protected $signature = 'owner:recover {email : Email address of the installation owner}';

    protected $description = 'Set a new password for the installation owner through the console';

    public function handle(): int
    {
        $ownerId = DB::table('installation_metadata')->where('id', 1)->value('owner_id');
        $owner = $ownerId ? User::query()->whereKey($ownerId)->first() : null;
        if (! $owner || ! hash_equals($owner->email, (string) $this->argument('email'))) {
            $this->error('That email does not identify the installation owner.');

            return self::FAILURE;
        }
        if (! $this->input->isInteractive() || ! $this->confirm("Reset the password for installation owner {$owner->email}?")) {
            $this->error('Owner recovery requires an interactive confirmation.');

            return self::FAILURE;
        }

        $password = $this->secret('New password');
        $confirmation = $this->secret('Confirm new password');
        Validator::make(['password' => $password, 'password_confirmation' => $confirmation], [
            'password' => ['required', 'string', Password::default(), 'confirmed'],
        ])->validate();

        $owner->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
        if (config('session.driver') === 'database') {
            DB::connection(config('session.connection'))->table(config('session.table', 'sessions'))
                ->where('user_id', $owner->id)->delete();
        }
        $this->info('Installation owner password updated.');

        return self::SUCCESS;
    }
}
