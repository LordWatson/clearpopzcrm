<?php

use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Public sign-up is off (this app holds customer data), so staff accounts are created here:
//   php artisan crm:user "Jane Doe" jane@example.com
Artisan::command('crm:user {name} {email}', function (string $name, string $email) {
    $data = ['name' => $name, 'email' => $email, 'password' => $this->secret('Password')];

    $validator = Validator::make($data, [
        'email' => ['required', 'email', 'unique:users,email'],
        'password' => ['required', Password::defaults()],
    ]);

    if ($validator->fails()) {
        $this->error(implode(' ', $validator->errors()->all()));

        return 1;
    }

    User::forceCreate([...$data, 'password' => Hash::make($data['password']), 'email_verified_at' => now()]);
    $this->info("Created {$email}.");
})->purpose('Create a CRM staff account');
