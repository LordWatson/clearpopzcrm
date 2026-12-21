import { router, useForm } from '@inertiajs/react';
import { Check, Trash2 } from 'lucide-react';
import { OptionSelect } from '@/components/crm/form';
import { confirmDialog } from '@/components/confirm-dialog';
import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
import { EmptyState } from '@/components/page';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { formatDate, formatDateTime } from '@/lib/dates';
import { statusMap } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { Activity, SubjectType } from '@/types';

const typeOptions = Object.entries(statusMap.activity).map(([value, def]) => ({
    value,
    label: def.label,
}));

export function completeTask(activity: Activity, completed: boolean) {
    router.put(
        `/activities/${activity.id}`,
        { completed },
        { preserveScroll: true },
    );
}

export async function deleteActivity(activity: Activity) {
    const ok = await confirmDialog({
        title: 'Remove this entry?',
        description: 'It will be deleted from the timeline for everyone.',
        confirmLabel: 'Remove',
        tone: 'destructive',
    });

    if (ok) {
        router.delete(`/activities/${activity.id}`, { preserveScroll: true });
    }
}

/** Log a note / call / email / meeting, or set a task with a due date. */
export function ActivityComposer({
    subjectType = null,
    subjectId = null,
    defaultType = 'note',
}: {
    subjectType?: SubjectType | null;
    subjectId?: number | null;
    defaultType?: string;
}) {
    const form = useForm({
        type: defaultType,
        body: '',
        due_at: null as string | null,
        subject_type: subjectType,
        subject_id: subjectId,
    });
    const isTask = form.data.type === 'task';

    return (
        <form
            className="grid gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                form.post('/activities', {
                    preserveScroll: true,
                    onSuccess: () => form.reset('body', 'due_at'),
                });
            }}
        >
            <Textarea
                aria-label={isTask ? 'Task' : 'Activity note'}
                placeholder={
                    isTask
                        ? 'What needs doing?'
                        : 'Log a note, call or meeting…'
                }
                rows={2}
                required
                value={form.data.body}
                onChange={(e) => form.setData('body', e.target.value)}
            />
            <InputError message={form.errors.body ?? form.errors.due_at} />
            <div className="flex flex-wrap items-center gap-2">
                <OptionSelect
                    aria-label="Type"
                    className="w-32"
                    value={form.data.type}
                    onChange={(value) => form.setData('type', value ?? 'note')}
                    options={typeOptions}
                />
                {isTask && (
                    <DatePicker
                        aria-label="Due date"
                        placeholder="Due date"
                        clearable
                        className="w-40"
                        value={form.data.due_at}
                        onChange={(value) => form.setData('due_at', value)}
                    />
                )}
                <Button
                    type="submit"
                    size="sm"
                    className="ml-auto"
                    disabled={form.processing}
                >
                    {isTask ? 'Add task' : 'Log'}
                </Button>
            </div>
        </form>
    );
}

/** The activity history of one contact, company or order, newest first, with the composer on top. */
export function ActivityTimeline({
    activities,
    subjectType,
    subjectId,
}: {
    activities: Activity[];
    subjectType: SubjectType;
    subjectId: number;
}) {
    return (
        <div className="flex flex-col gap-6">
            <ActivityComposer subjectType={subjectType} subjectId={subjectId} />
            {activities.length === 0 ? (
                <EmptyState
                    compact
                    icon={Check}
                    title="Nothing logged yet."
                    description="Notes, calls and tasks you add will build up a history here."
                />
            ) : (
                <ol className="flex flex-col border-t border-border">
                    {activities.map((activity) => {
                        const isTask = activity.type === 'task';
                        const done = activity.completed_at !== null;

                        return (
                            <li
                                key={activity.id}
                                className="group flex items-start gap-3 border-b border-border py-3.5"
                            >
                                {isTask && (
                                    <Checkbox
                                        aria-label={
                                            done
                                                ? 'Reopen task'
                                                : 'Complete task'
                                        }
                                        className="mt-1"
                                        checked={done}
                                        onCheckedChange={(checked) =>
                                            completeTask(
                                                activity,
                                                checked === true,
                                            )
                                        }
                                    />
                                )}
                                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                    <p
                                        className={cn(
                                            'text-sm whitespace-pre-wrap',
                                            done &&
                                                'text-muted-foreground line-through',
                                        )}
                                    >
                                        {activity.body}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                        <StatusPill
                                            kind="activity"
                                            value={activity.type}
                                        />
                                        <span>
                                            {formatDateTime(
                                                activity.created_at,
                                            )}
                                        </span>
                                        <span>
                                            {activity.user?.name ?? 'Website'}
                                        </span>
                                        {isTask && activity.due_at && (
                                            <span>
                                                Due{' '}
                                                {formatDate(activity.due_at)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Remove entry"
                                    className="size-8 text-muted-foreground opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                                    onClick={() => deleteActivity(activity)}
                                >
                                    <Trash2 />
                                </Button>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
