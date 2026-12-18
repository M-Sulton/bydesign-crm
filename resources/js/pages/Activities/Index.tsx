import { useState, type FormEvent } from 'react';
import { router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconCheck, IconPlus, IconTrash } from '@/components/Icons';
import { Button, Drawer, EmptyState, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatDate } from '@/lib/format';
import type { Activity, Client, Lead, Project, SharedProps, TeamMember } from '@/types/crm';

export default function ActivitiesIndex({
    activities,
    counts,
    today,
    filters,
    types,
    leads,
    clients,
    projects,
    team,
}: {
    activities: Activity[];
    counts: Record<string, number>;
    today: string;
    filters: { filter: string; type: string };
    types: string[];
    leads: Lead[];
    clients: Client[];
    projects: Project[];
    team: TeamMember[];
}) {
    const { auth } = usePage<SharedProps>().props;
    const canDelete = Boolean(auth.can.manageLeads);

    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        type: types[0] ?? 'Call',
        title: '',
        description: '',
        lead_id: '',
        client_id: '',
        project_id: '',
        assigned_id: auth.user ? String(auth.user.id) : '',
        scheduled_date: today,
        scheduled_time: '11:00',
    });

    function applyFilter(next: Partial<typeof filters>) {
        router.get(
            '/activities',
            {
                filter: next.filter ?? filters.filter,
                type: next.type ?? (filters.type || 'all'),
            },
            { preserveState: true, replace: true },
        );
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        router.post(
            '/activities',
            {
                ...form,
                description: form.description || null,
                lead_id: form.lead_id ? Number(form.lead_id) : null,
                client_id: form.client_id ? Number(form.client_id) : null,
                project_id: form.project_id ? Number(form.project_id) : null,
                assigned_id: form.assigned_id ? Number(form.assigned_id) : null,
                scheduled_date: form.scheduled_date || null,
                scheduled_time: form.scheduled_time || null,
            },
            {
                onSuccess: () => {
                    setOpen(false);
                    setForm({ ...form, title: '', description: '' });
                },
            },
        );
    }

    function toggle(act: Activity) {
        router.put(`/activities/${act.id}`, { completed: !act.completed_at });
    }

    function destroy(act: Activity) {
        router.delete(`/activities/${act.id}`);
    }

    const tabs = [
        { key: 'open', label: 'Open' },
        { key: 'overdue', label: 'Overdue' },
        { key: 'today', label: 'Today' },
        { key: 'upcoming', label: 'Upcoming' },
        { key: 'completed', label: 'Completed' },
    ];

    return (
        <AppLayout
            title="Follow-ups & schedule"
            subtitle="Consultations, showroom visits at VERTEX, site inspections, and defect checks"
            actions={
                <Button onClick={() => setOpen(true)}>
                    <IconPlus className="size-4" />
                    Schedule activity
                </Button>
            }
        >
            <div className="flex flex-wrap items-center justify-between gap-4 border border-stone-line bg-surface p-4">
                <div className="flex flex-wrap gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => applyFilter({ filter: tab.key })}
                            className={`px-3.5 py-1.5 rounded-[2px] border text-[13px] font-medium cursor-pointer tabular-nums ${
                                filters.filter === tab.key
                                    ? 'border-charcoal bg-charcoal text-white'
                                    : 'border-stone-line bg-canvas text-ink-muted hover:text-ink'
                            }`}
                        >
                            {tab.label} ({counts[tab.key] ?? 0})
                        </button>
                    ))}
                </div>
                <SelectInput
                    value={filters.type || 'all'}
                    onChange={(e) => applyFilter({ type: e.target.value })}
                    className="w-auto min-w-[165px]"
                >
                    <option value="all">All types</option>
                    {types.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </SelectInput>
            </div>

            {activities.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        title="No activities in this view"
                        description="Schedule a showroom consultation, WhatsApp follow-up, or site inspection."
                        action={<Button onClick={() => setOpen(true)}>Schedule activity</Button>}
                    />
                </div>
            ) : (
                <ul className="mt-6 border border-stone-line bg-surface divide-y divide-stone-line">
                    {activities.map((act) => {
                        const done = Boolean(act.completed_at);
                        const overdue = !done && Boolean(act.scheduled_date && act.scheduled_date < today);
                        const linked = act.project?.title || act.lead?.name || act.client?.name || '';
                        return (
                            <li
                                key={act.id}
                                className="p-5 flex flex-wrap sm:flex-nowrap items-start justify-between gap-4"
                            >
                                <div className="flex items-start gap-3.5 min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => toggle(act)}
                                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[2px] border cursor-pointer ${
                                            done
                                                ? 'border-success bg-success text-white'
                                                : 'border-stone-strong bg-surface hover:border-charcoal'
                                        }`}
                                        aria-label={done ? `Reopen ${act.title}` : `Complete ${act.title}`}
                                    >
                                        {done && <IconCheck className="size-3.5" />}
                                    </button>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p
                                                className={`text-[14.5px] font-medium ${done ? 'line-through text-ink-muted' : 'text-ink'}`}
                                            >
                                                {act.title}
                                            </p>
                                            <StatusTag label={act.type} tone={overdue ? 'danger' : 'neutral'} />
                                        </div>
                                        {act.description && (
                                            <p className="mt-1 text-[13px] text-ink-muted max-w-2xl">
                                                {act.description}
                                            </p>
                                        )}
                                        <p className="mt-1.5 text-[12px] text-ink-muted">
                                            {[linked, act.assigned?.name].filter(Boolean).join(', ')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 shrink-0 pl-9 sm:pl-0">
                                    <div className="text-right tabular-nums">
                                        <p
                                            className={`text-[13px] font-medium ${overdue ? 'text-danger' : 'text-ink'}`}
                                        >
                                            {formatDate(act.scheduled_date)}
                                        </p>
                                        {act.scheduled_time && (
                                            <p className="text-[12px] text-ink-muted">{act.scheduled_time}</p>
                                        )}
                                    </div>
                                    {canDelete && (
                                        <button
                                            type="button"
                                            onClick={() => destroy(act)}
                                            className="p-1.5 text-ink-muted hover:text-danger cursor-pointer"
                                            aria-label={`Delete ${act.title}`}
                                        >
                                            <IconTrash className="size-4" />
                                        </button>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            <Drawer open={open} onClose={() => setOpen(false)} title="Schedule activity">
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Type">
                            <SelectInput value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                                {types.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Assign to">
                            <SelectInput
                                value={form.assigned_id}
                                onChange={(e) => setForm({ ...form, assigned_id: e.target.value })}
                            >
                                {team.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <Field label="Activity title" required>
                        <TextInput
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="e.g. Confirm carpentry laminate samples"
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Date">
                            <TextInput
                                type="date"
                                value={form.scheduled_date}
                                onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
                            />
                        </Field>
                        <Field label="Time">
                            <TextInput
                                type="time"
                                value={form.scheduled_time}
                                onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })}
                            />
                        </Field>
                    </div>
                    <Field label="Link to lead (optional)">
                        <SelectInput
                            value={form.lead_id}
                            onChange={(e) => setForm({ ...form, lead_id: e.target.value })}
                        >
                            <option value="">None</option>
                            {leads.map((l) => (
                                <option key={l.id} value={l.id}>
                                    {l.code} {l.name}
                                </option>
                            ))}
                        </SelectInput>
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Link to client">
                            <SelectInput
                                value={form.client_id}
                                onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                            >
                                <option value="">None</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Link to project">
                            <SelectInput
                                value={form.project_id}
                                onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                            >
                                <option value="">None</option>
                                {projects.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.code}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <Field label="Notes">
                        <TextArea
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </Field>
                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Schedule</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
