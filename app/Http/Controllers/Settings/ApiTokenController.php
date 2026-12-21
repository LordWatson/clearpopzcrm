<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Sanctum\PersonalAccessToken;

class ApiTokenController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('settings/api-keys', [
            'tokens' => PersonalAccessToken::with('tokenable:id,name')
                ->latest()
                ->get()
                ->map(fn (PersonalAccessToken $token) => [
                    'id' => $token->id,
                    'name' => $token->name,
                    'created_by' => $token->tokenable?->name,
                    'created_at' => $token->created_at,
                    'last_used_at' => $token->last_used_at,
                ]),
            'endpoint' => route('api.orders.store'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100']]);
        $token = $request->user()->createToken($data['name'], ['orders:write']);

        // Shown once: only the hash is stored, so it can never be displayed again.
        Inertia::flash('apiKey', $token->plainTextToken);

        return back();
    }

    public function destroy(PersonalAccessToken $token): RedirectResponse
    {
        $token->delete();
        $this->toast('API key revoked.');

        return back();
    }
}
