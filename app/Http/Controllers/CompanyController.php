<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanyController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate(['search' => ['nullable', 'string', 'max:100']]);

        return Inertia::render('companies/index', [
            'companies' => Company::query()
                ->withCount(['contacts', 'deals'])
                ->when($filters['search'] ?? null, fn ($q, $search) => $q
                    ->whereAny(['name', 'email', 'website'], 'like', "%{$search}%"))
                ->orderBy('name')
                ->paginate(25)
                ->withQueryString(),
            'filters' => $filters + ['search' => null],
        ]);
    }

    public function show(Company $company): Response
    {
        return Inertia::render('companies/show', [
            'company' => $company,
            'contacts' => $company->contacts()->orderBy('first_name')->get(),
            'deals' => $company->deals()->latest()->get(),
            'activities' => $company->activities()->with('user:id,name')->limit(100)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $company = Company::create($this->validated($request));
        $this->toast('Company added.');

        return to_route('companies.show', $company);
    }

    public function update(Request $request, Company $company): RedirectResponse
    {
        $company->update($this->validated($request));
        $this->toast('Company updated.');

        return back();
    }

    public function destroy(Company $company): RedirectResponse
    {
        $company->activities()->delete();
        $company->delete();
        $this->toast('Company deleted.');

        return to_route('companies.index');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'website' => ['nullable', 'url:http,https', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:10000'],
        ]);
    }
}
