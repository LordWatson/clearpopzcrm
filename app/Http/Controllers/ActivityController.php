<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ActivityController extends Controller
{
    /** The Tasks page: every activity of type `task`, open first. */
    public function index(Request $request): Response
    {
        $filters = $request->validate(['status' => ['nullable', Rule::in(['open', 'done'])]]);
        $status = $filters['status'] ?? 'open';

        return Inertia::render('tasks/index', [
            'tasks' => Activity::query()
                ->where('type', 'task')
                ->with(['subject', 'user:id,name'])
                ->when($status === 'open', fn ($q) => $q->whereNull('completed_at')->orderByRaw('due_at is null')->orderBy('due_at'))
                ->when($status === 'done', fn ($q) => $q->whereNotNull('completed_at')->latest('completed_at'))
                ->paginate(50)
                ->withQueryString(),
            'filters' => ['status' => $status],
            'counts' => [
                'open' => Activity::where('type', 'task')->whereNull('completed_at')->count(),
                'overdue' => Activity::where('type', 'task')->whereNull('completed_at')->where('due_at', '<', now())->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(Activity::TYPES)],
            'body' => ['required', 'string', 'max:10000'],
            'due_at' => ['nullable', 'date'],
            'subject_type' => ['nullable', 'required_with:subject_id', Rule::in(array_keys(Activity::SUBJECTS))],
            'subject_id' => ['nullable', 'required_with:subject_type', 'integer'],
        ]);

        if ($data['subject_type'] ?? null) {
            abort_unless(Activity::SUBJECTS[$data['subject_type']]::whereKey($data['subject_id'])->exists(), 422);
        }

        // A task is due by the end of its day, so it only turns overdue the day after.
        $data['due_at'] = ($data['due_at'] ?? null) ? Carbon::parse($data['due_at'])->endOfDay() : null;

        Activity::create($data + ['user_id' => $request->user()->id]);
        $this->toast($data['type'] === 'task' ? 'Task added.' : 'Logged.');

        return back();
    }

    /** Ticks a task done (or reopens it). */
    public function update(Request $request, Activity $activity): RedirectResponse
    {
        $data = $request->validate(['completed' => ['required', 'boolean']]);
        $activity->update(['completed_at' => $data['completed'] ? now() : null]);

        return back();
    }

    public function destroy(Activity $activity): RedirectResponse
    {
        $activity->delete();
        $this->toast('Removed.');

        return back();
    }
}
