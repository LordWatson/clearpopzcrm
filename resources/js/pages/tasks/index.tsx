import { Head } from '@inertiajs/react';
import { CheckSquare } from 'lucide-react';
import { ActivityComposer } from '@/components/crm/activity-timeline';
import { FilterTabs, useListFilters } from '@/components/crm/list-controls';
import { TaskRow } from '@/components/crm/task-row';
import {
    ChapterHero,
    EmptyState,
    HeroStat,
    Page,
    Panel,
} from '@/components/page';
import { Pagination } from '@/components/pagination';
import type { Activity, Paginated } from '@/types';

export default function TasksIndex({
    tasks,
    filters,
    counts,
}: {
    tasks: Paginated<Activity>;
    filters: { status: string };
    counts: { open: number; overdue: number };
}) {
    const apply = useListFilters('/tasks', filters);

    return (
        <>
            <Head title="Tasks" />
            <Page>
                <ChapterHero
                    eyebrow={`Follow-ups — ${counts.overdue} overdue`}
                    title={
                        <>
                            The <em>to-do</em> list.
                        </>
                    }
                    description="Every follow-up across contacts, companies and orders. Tick them off as you go."
                    aside={
                        <HeroStat
                            icon={CheckSquare}
                            eyebrow="Open tasks"
                            value={String(counts.open).padStart(2, '0')}
                            caption={
                                counts.overdue > 0
                                    ? `${counts.overdue} past due`
                                    : 'All on track'
                            }
                        />
                    }
                />

                <div className="grid animate-rise items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <section className="flex flex-col gap-4">
                        <FilterTabs
                            label="Filter tasks"
                            value={filters.status}
                            onChange={(status) =>
                                apply({ status: status ?? 'open' })
                            }
                            tabs={[
                                {
                                    value: 'open',
                                    label: 'Open',
                                    count: counts.open,
                                },
                                { value: 'done', label: 'Done' },
                            ]}
                        />
                        {tasks.data.length === 0 ? (
                            <EmptyState
                                compact
                                icon={CheckSquare}
                                title={
                                    filters.status === 'open'
                                        ? 'All caught up.'
                                        : 'Nothing completed yet.'
                                }
                                description="Add a task here, or from any contact, company or order."
                            />
                        ) : (
                            <Panel bodyClassName="py-1 sm:py-1">
                                <ul>
                                    {tasks.data.map((task) => (
                                        <TaskRow key={task.id} task={task} />
                                    ))}
                                </ul>
                            </Panel>
                        )}
                        {tasks.last_page > 1 && (
                            <Pagination
                                page={tasks}
                                label="tasks"
                                onPageChange={(page) => apply({ page })}
                            />
                        )}
                    </section>

                    <Panel title="New task" description="Not tied to a record.">
                        <ActivityComposer defaultType="task" />
                    </Panel>
                </div>
            </Page>
        </>
    );
}

TasksIndex.layout = {
    breadcrumbs: [{ title: 'Tasks', href: '/tasks' }],
};
