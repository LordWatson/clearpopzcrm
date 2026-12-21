import { Link } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import {
    completeTask,
    deleteActivity,
} from '@/components/crm/activity-timeline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { Activity } from '@/types';

/** "Jane Doe" / "Order #1001" + where it lives, for a task that hangs off a record. */
function subjectLink(task: Activity) {
    if (!task.subject || !task.subject_type) {
        return null;
    }

    const path = { contact: 'contacts', company: 'companies', order: 'orders' }[
        task.subject_type
    ];
    const label =
        task.subject_type === 'order'
            ? `Order ${task.subject.number ?? task.subject.external_id}`
            : task.subject.name;

    return { href: `/${path}/${task.subject.id}`, label };
}

export function TaskRow({ task }: { task: Activity }) {
    const done = task.completed_at !== null;
    const overdue =
        !done && task.due_at !== null && new Date(task.due_at) < new Date();
    const subject = subjectLink(task);

    return (
        <li className="group flex items-start gap-3 border-b border-border py-3.5 last:border-b-0">
            <Checkbox
                aria-label={done ? 'Reopen task' : 'Complete task'}
                className="mt-1"
                checked={done}
                onCheckedChange={(checked) =>
                    completeTask(task, checked === true)
                }
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p
                    className={cn(
                        'text-sm whitespace-pre-wrap',
                        done && 'text-muted-foreground line-through',
                    )}
                >
                    {task.body}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {task.due_at &&
                        (overdue ? (
                            <Badge variant="destructive">
                                Overdue · {formatDate(task.due_at)}
                            </Badge>
                        ) : (
                            <span>Due {formatDate(task.due_at)}</span>
                        ))}
                    {subject && (
                        <Link
                            href={subject.href}
                            className="text-primary underline underline-offset-4"
                        >
                            {subject.label}
                        </Link>
                    )}
                    {task.user && <span>{task.user.name}</span>}
                </div>
            </div>
            <Button
                variant="ghost"
                size="icon"
                aria-label="Remove task"
                className="size-8 text-muted-foreground opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                onClick={() => deleteActivity(task)}
            >
                <Trash2 />
            </Button>
        </li>
    );
}
