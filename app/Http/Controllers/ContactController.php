<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Contact;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    private const SORTS = ['first_name', 'email', 'status', 'created_at', 'orders_count'];

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(Contact::STATUSES)],
            'sort' => ['nullable', Rule::in(self::SORTS)],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);

        $contacts = Contact::query()
            ->with('company:id,name')
            ->withCount('orders')
            ->withSum(['orders as lifetime_value' => fn ($q) => $q->revenue()], 'total')
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(fn ($q) => $q
                ->whereAny(['first_name', 'last_name', 'email', 'phone'], 'like', "%{$search}%")))
            ->orderBy($filters['sort'] ?? 'created_at', $filters['direction'] ?? 'desc')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('contacts/index', [
            'contacts' => $contacts,
            'filters' => $filters + ['search' => null, 'status' => null, 'sort' => null, 'direction' => null],
            'companies' => Company::orderBy('name')->get(['id', 'name']),
            'counts' => Contact::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
        ]);
    }

    public function show(Contact $contact): Response
    {
        return Inertia::render('contacts/show', [
            'contact' => $contact->load('company:id,name'),
            'orders' => $contact->orders()->latest('placed_at')->limit(50)->get(),
            'deals' => $contact->deals()->latest()->get(),
            'activities' => $contact->activities()->with('user:id,name')->limit(100)->get(),
            'lifetimeValue' => (float) $contact->orders()->revenue()->sum('total'),
            'companies' => Company::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $contact = Contact::create($this->validated($request));
        $this->toast('Contact added.');

        return to_route('contacts.show', $contact);
    }

    public function update(Request $request, Contact $contact): RedirectResponse
    {
        $contact->update($this->validated($request, $contact));
        $this->toast('Contact updated.');

        return back();
    }

    public function destroy(Contact $contact): RedirectResponse
    {
        $contact->activities()->delete();
        $contact->delete();
        $this->toast('Contact deleted.');

        return to_route('contacts.index');
    }

    private function validated(Request $request, ?Contact $contact = null): array
    {
        return $request->validate([
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('contacts')->ignore($contact)],
            'phone' => ['nullable', 'string', 'max:50'],
            'job_title' => ['nullable', 'string', 'max:255'],
            'company_id' => ['nullable', 'exists:companies,id'],
            'status' => ['required', Rule::in(Contact::STATUSES)],
            'notes' => ['nullable', 'string', 'max:10000'],
        ]);
    }
}
