<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DealController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            // "open" is every stage that is not won or lost.
            'stage' => ['nullable', Rule::in(['open', ...Deal::STAGES])],
            'owner' => ['nullable', 'integer'],
            'sort' => ['nullable', Rule::in(['title', 'stage', 'value', 'expected_close_date', 'created_at'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);

        $counts = Deal::selectRaw('stage, count(*) as total')->groupBy('stage')->pluck('total', 'stage');

        return Inertia::render('deals/index', [
            'deals' => Deal::with(['contact:id,first_name,last_name', 'company:id,name', 'owner:id,name'])
                ->when($filters['stage'] ?? null, fn ($q, $stage) => $stage === 'open' ? $q->open() : $q->where('stage', $stage))
                ->when($filters['owner'] ?? null, fn ($q, $owner) => $q->where('owner_id', $owner))
                ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(fn ($q) => $q
                    ->where('title', 'like', "%{$search}%")
                    ->orWhereHas('contact', fn ($q) => $q->whereAny(['first_name', 'last_name', 'email'], 'like', "%{$search}%"))
                    ->orWhereHas('company', fn ($q) => $q->where('name', 'like', "%{$search}%"))))
                ->orderBy($filters['sort'] ?? 'created_at', $filters['direction'] ?? 'desc')
                ->paginate(25)
                ->withQueryString(),
            'filters' => $filters + ['search' => null, 'stage' => null, 'owner' => null, 'sort' => null, 'direction' => null],
            'counts' => $counts,
            'summary' => [
                'open_count' => Deal::open()->count(),
                'open_value' => (float) Deal::open()->sum('value'),
                'won_value' => (float) Deal::where('stage', 'won')->sum('value'),
                'won_this_month' => (float) Deal::where('stage', 'won')->where('closed_at', '>=', now()->startOfMonth())->sum('value'),
            ],
            'stages' => Deal::STAGES,
            'contacts' => Contact::orderBy('first_name')->get(['id', 'first_name', 'last_name']),
            'companies' => Company::orderBy('name')->get(['id', 'name']),
            'users' => User::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Deal::create($this->validated($request) + ['owner_id' => $request->user()->id]);
        $this->toast('Deal added.');

        return back();
    }

    /** A PATCH with only `stage` is the list's inline stage change. */
    public function update(Request $request, Deal $deal): RedirectResponse
    {
        $deal->update($this->validated($request, partial: true));
        $this->toast('Deal updated.');

        return back();
    }

    public function destroy(Deal $deal): RedirectResponse
    {
        $deal->delete();
        $this->toast('Deal deleted.');

        return back();
    }

    private function validated(Request $request, bool $partial = false): array
    {
        $required = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'title' => [$required, 'string', 'max:255'],
            'stage' => [$required, Rule::in(Deal::STAGES)],
            'value' => [$required, 'numeric', 'min:0', 'max:9999999999.99'],
            'contact_id' => ['nullable', 'exists:contacts,id'],
            'company_id' => ['nullable', 'exists:companies,id'],
            'owner_id' => ['nullable', 'exists:users,id'],
            'expected_close_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:10000'],
        ]);
    }
}
