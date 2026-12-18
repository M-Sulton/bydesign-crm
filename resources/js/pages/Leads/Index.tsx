import { useState, type FormEvent } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconDownload, IconEdit, IconPlus, IconSearch, IconTrash } from '@/components/Icons';
import { Button, Drawer, EmptyState, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatDate, formatSGD, statusTone, whatsappUrl } from '@/lib/format';
import type { Lead, SharedProps, TeamMember } from '@/types/crm';

type LeadProps = {
    leads: Lead[];
    allCount: number;
    totalPipelineCents: number;
    stageCounts: Record<string, number>;
    filters: { search: string; stage: string; property_type: string; view: string };
    team: TeamMember[];
    propertyTypes: string[];
    designThemes: string[];
    sources: string[];
    stages: string[];
    priorities: string[];
};

export default function LeadsIndex({
    leads,
    allCount,
    totalPipelineCents,
    stageCounts,
    filters,
    team,
    propertyTypes,
    designThemes,
    sources,
    stages,
    priorities,
}: LeadProps) {
    const { auth } = usePage<SharedProps>().props;
    const canManage = Boolean(auth.can.manageLeads);
    const canDelete = Boolean(auth.can.deleteLeads);

    const [search, setSearch] = useState(filters.search ?? '');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editing, setEditing] = useState<Lead | null>(null);

    const form = useForm({
        name: '',
        phone: '',
        email: '',
        property_type: propertyTypes[0] ?? 'HDB BTO',
        unit_type: '',
        design_theme: designThemes[0] ?? 'Modern Japandi',
        budget_sgd: '65000',
        source: sources[0] ?? 'Website Enquire',
        stage: 'New',
        priority: 'Medium',
        assigned_id: '',
        next_follow_up_date: '',
        notes: '',
    });

    function applyFilter(next: Partial<typeof filters>) {
        router.get(
            '/leads',
            {
                search: next.search ?? search,
                stage: next.stage ?? (filters.stage || 'all'),
                property_type: next.property_type ?? (filters.property_type || 'all'),
                view: next.view ?? (filters.view || 'table'),
            },
            { preserveState: true, replace: true },
        );
    }

    function openCreate() {
        setEditing(null);
        form.reset();
        form.clearErrors();
        form.setData({
            name: '',
            phone: '',
            email: '',
            property_type: propertyTypes[0] ?? 'HDB BTO',
            unit_type: '',
            design_theme: designThemes[0] ?? 'Modern Japandi',
            budget_sgd: '65000',
            source: sources[0] ?? 'Website Enquire',
            stage: 'New',
            priority: 'Medium',
            assigned_id: auth.user ? String(auth.user.id) : '',
            next_follow_up_date: '',
            notes: '',
        });
        setDrawerOpen(true);
    }

    function openEdit(lead: Lead) {
        setEditing(lead);
        form.clearErrors();
        form.setData({
            name: lead.name,
            phone: lead.phone,
            email: lead.email,
            property_type: lead.property_type,
            unit_type: lead.unit_type ?? '',
            design_theme: lead.design_theme ?? '',
            budget_sgd: String(Math.round(lead.estimated_budget_cents / 100)),
            source: lead.source,
            stage: lead.stage,
            priority: lead.priority,
            assigned_id: lead.assigned_id ? String(lead.assigned_id) : '',
            next_follow_up_date: lead.next_follow_up_date ?? '',
            notes: lead.notes ?? '',
        });
        setDrawerOpen(true);
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        const payload = {
            ...form.data,
            budget_sgd: Number(form.data.budget_sgd || 0),
            assigned_id: form.data.assigned_id ? Number(form.data.assigned_id) : null,
            next_follow_up_date: form.data.next_follow_up_date || null,
            unit_type: form.data.unit_type || null,
            design_theme: form.data.design_theme || null,
            notes: form.data.notes || null,
        };
        if (editing) {
            router.put(`/leads/${editing.id}`, payload, {
                onSuccess: () => setDrawerOpen(false),
            });
        } else {
            router.post('/leads', payload, {
                onSuccess: () => setDrawerOpen(false),
            });
        }
    }

    function convertLead(lead: Lead) {
        if (!window.confirm(`Convert ${lead.name} into an active client and project?`)) return;
        router.post(`/leads/${lead.id}/convert`);
    }

    function deleteLead(lead: Lead) {
        if (!window.confirm(`Delete lead ${lead.code} (${lead.name})?`)) return;
        router.delete(`/leads/${lead.id}`);
    }

    const activeView = filters.view === 'board' ? 'board' : 'table';

    return (
        <AppLayout
            title="Leads & enquiries"
            subtitle={`${allCount} records in studio pipeline, ${formatSGD(totalPipelineCents)} open estimated value`}
            actions={
                <>
                    <a href="/leads/export">
                        <Button variant="secondary">
                            <IconDownload className="size-4" />
                            Export CSV
                        </Button>
                    </a>
                    {canManage && (
                        <Button onClick={openCreate}>
                            <IconPlus className="size-4" />
                            New lead
                        </Button>
                    )}
                </>
            }
        >
            <div className="flex flex-col gap-4 border border-stone-line bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-3">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilter({ search });
                        }}
                        className="relative flex-1 min-w-[220px]"
                    >
                        <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                        <TextInput
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, code, phone, estate..."
                            className="pl-9"
                        />
                    </form>

                    <SelectInput
                        value={filters.property_type || 'all'}
                        onChange={(e) => applyFilter({ property_type: e.target.value })}
                        className="w-auto min-w-[150px]"
                        aria-label="Filter by property type"
                    >
                        <option value="all">All properties</option>
                        {propertyTypes.map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </SelectInput>

                    <div className="inline-flex border border-stone-strong rounded-[2px] overflow-hidden">
                        <button
                            type="button"
                            onClick={() => applyFilter({ view: 'table' })}
                            className={`px-3.5 min-h-[38px] text-[13px] font-medium cursor-pointer ${
                                activeView === 'table'
                                    ? 'bg-charcoal text-white'
                                    : 'bg-surface text-ink-muted hover:text-ink'
                            }`}
                        >
                            Table
                        </button>
                        <button
                            type="button"
                            onClick={() => applyFilter({ view: 'board' })}
                            className={`px-3.5 min-h-[38px] text-[13px] font-medium cursor-pointer ${
                                activeView === 'board'
                                    ? 'bg-charcoal text-white'
                                    : 'bg-surface text-ink-muted hover:text-ink'
                            }`}
                        >
                            Stage board
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-stone-line pt-3.5">
                    <button
                        type="button"
                        onClick={() => applyFilter({ stage: 'all' })}
                        className={`px-3 py-1.5 rounded-[2px] text-[12.5px] font-medium border cursor-pointer transition-colors ${
                            !filters.stage || filters.stage === 'all'
                                ? 'border-charcoal bg-charcoal text-white'
                                : 'border-stone-line bg-canvas text-ink-muted hover:text-ink'
                        }`}
                    >
                        All ({allCount})
                    </button>
                    {stages.map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => applyFilter({ stage: st })}
                            className={`px-3 py-1.5 rounded-[2px] text-[12.5px] font-medium border cursor-pointer transition-colors tabular-nums ${
                                filters.stage === st
                                    ? 'border-charcoal bg-charcoal text-white'
                                    : 'border-stone-line bg-canvas text-ink-muted hover:text-ink'
                            }`}
                        >
                            {st} ({stageCounts[st] ?? 0})
                        </button>
                    ))}
                </div>
            </div>

            {leads.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        title="No matching enquiries"
                        description="Adjust your search or stage filter, or record a new homeowner enquiry."
                        action={canManage ? <Button onClick={openCreate}>New lead</Button> : undefined}
                    />
                </div>
            ) : activeView === 'board' ? (
                <div className="mt-6 overflow-x-auto pb-4">
                    <div className="grid grid-flow-col auto-cols-[270px] gap-4">
                        {stages.map((st) => {
                            const items = leads.filter((l) => l.stage === st);
                            return (
                                <section key={st} className="border border-stone-line bg-surface flex flex-col">
                                    <header className="flex items-center justify-between border-b border-stone-line bg-canvas/70 px-4 py-3">
                                        <span className="text-[13px] font-semibold text-charcoal">{st}</span>
                                        <span className="text-[12px] text-ink-muted tabular-nums">{items.length}</span>
                                    </header>
                                    <div className="flex flex-col divide-y divide-stone-line">
                                        {items.length === 0 ? (
                                            <p className="px-4 py-6 text-[12.5px] text-ink-muted">No leads</p>
                                        ) : (
                                            items.map((lead) => (
                                                <article key={lead.id} className="p-4 flex flex-col gap-2">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(lead)}
                                                            className="text-left text-[13.5px] font-medium text-ink hover:text-brass-ink cursor-pointer"
                                                        >
                                                            {lead.name}
                                                        </button>
                                                        <StatusTag
                                                            label={lead.priority}
                                                            tone={statusTone(lead.priority)}
                                                        />
                                                    </div>
                                                    <p className="text-[12.5px] text-ink-muted">
                                                        {lead.property_type}
                                                        {lead.unit_type ? `, ${lead.unit_type}` : ''}
                                                    </p>
                                                    <div className="flex items-center justify-between text-[12.5px] tabular-nums pt-1">
                                                        <span className="font-medium text-charcoal">
                                                            {formatSGD(lead.estimated_budget_cents)}
                                                        </span>
                                                        <span className="text-ink-muted">
                                                            {lead.assigned
                                                                ? lead.assigned.name.split(' ')[0]
                                                                : 'Unassigned'}
                                                        </span>
                                                    </div>
                                                    {canManage && !lead.client_id && (
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            className="mt-1 w-full"
                                                            onClick={() => convertLead(lead)}
                                                        >
                                                            Convert to project
                                                        </Button>
                                                    )}
                                                </article>
                                            ))
                                        )}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="mt-6 border border-stone-line bg-surface overflow-x-auto">
                    <table className="w-full min-w-[920px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                                <th className="py-3 pl-5 pr-3">Lead</th>
                                <th className="py-3 px-3">Contact</th>
                                <th className="py-3 px-3">Property & theme</th>
                                <th className="py-3 px-3">Stage</th>
                                <th className="py-3 px-3">Follow-up</th>
                                <th className="py-3 px-3 text-right">Budget</th>
                                <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line text-[13.5px]">
                            {leads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-canvas/40 transition-colors">
                                    <td className="py-3.5 pl-5 pr-3">
                                        <p className="font-medium text-ink">{lead.name}</p>
                                        <p className="text-[12px] text-ink-muted tabular-nums">
                                            {lead.code}, {lead.source}
                                        </p>
                                        {lead.floorplan_path && (
                                            <a
                                                href={`/leads/${lead.id}/floorplan`}
                                                className="mt-1 inline-block text-[12px] font-medium text-navy underline"
                                            >
                                                Download floorplan
                                            </a>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <a
                                            href={whatsappUrl(lead.phone)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[13px] font-medium text-ink hover:text-brass-ink tabular-nums"
                                        >
                                            {lead.phone}
                                        </a>
                                        <p className="text-[12px] text-ink-muted">{lead.email}</p>
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <p className="text-ink">{lead.property_type}</p>
                                        <p className="text-[12px] text-ink-muted">
                                            {[lead.unit_type, lead.design_theme].filter(Boolean).join(', ') || 'TBD'}
                                        </p>
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <div className="flex flex-col items-start gap-1">
                                            <StatusTag label={lead.stage} tone={statusTone(lead.stage)} />
                                            <span className="text-[12px] text-ink-muted">
                                                {lead.assigned ? lead.assigned.name : 'Unassigned'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 px-3 text-[13px] text-ink-muted tabular-nums">
                                        {formatDate(lead.next_follow_up_date)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right font-medium text-ink tabular-nums">
                                        {formatSGD(lead.estimated_budget_cents)}
                                    </td>
                                    <td className="py-3.5 pl-3 pr-5">
                                        <div className="flex items-center justify-end gap-1.5">
                                            {lead.client_id ? (
                                                <Link href={`/clients/${lead.client_id}`}>
                                                    <Button size="sm" variant="secondary">
                                                        View client
                                                    </Button>
                                                </Link>
                                            ) : (
                                                canManage && (
                                                    <Button size="sm" variant="brass" onClick={() => convertLead(lead)}>
                                                        Convert
                                                    </Button>
                                                )
                                            )}
                                            {canManage && (
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(lead)}
                                                    className="flex size-8 items-center justify-center rounded-[2px] border border-stone-line text-ink-muted hover:border-charcoal hover:text-charcoal cursor-pointer"
                                                    aria-label={`Edit ${lead.name}`}
                                                >
                                                    <IconEdit className="size-3.5" />
                                                </button>
                                            )}
                                            {canDelete && (
                                                <button
                                                    type="button"
                                                    onClick={() => deleteLead(lead)}
                                                    className="flex size-8 items-center justify-center rounded-[2px] border border-stone-line text-ink-muted hover:border-danger hover:text-danger cursor-pointer"
                                                    aria-label={`Delete ${lead.name}`}
                                                >
                                                    <IconTrash className="size-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Drawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                title={editing ? `Edit ${editing.code}` : 'New lead enquiry'}
                subtitle="Track homeowner consultation details, theme preference, and SGD estimate."
            >
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field label="Client name" error={form.errors.name} required>
                        <TextInput
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Phone / WhatsApp" error={form.errors.phone} required>
                            <TextInput
                                value={form.data.phone}
                                onChange={(e) => form.setData('phone', e.target.value)}
                                placeholder="+65 9XXX XXXX"
                                required
                            />
                        </Field>
                        <Field label="Email" error={form.errors.email} required>
                            <TextInput
                                type="email"
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                                required
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Property type" required>
                            <SelectInput
                                value={form.data.property_type}
                                onChange={(e) => form.setData('property_type', e.target.value)}
                            >
                                {propertyTypes.map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Unit & estate">
                            <TextInput
                                value={form.data.unit_type}
                                onChange={(e) => form.setData('unit_type', e.target.value)}
                                placeholder="e.g. 5-Room Tampines"
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Design theme">
                            <SelectInput
                                value={form.data.design_theme}
                                onChange={(e) => form.setData('design_theme', e.target.value)}
                            >
                                <option value="">Undecided</option>
                                {designThemes.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Estimated budget (SGD)">
                            <TextInput
                                type="number"
                                min="0"
                                step="500"
                                className="tabular-nums"
                                value={form.data.budget_sgd}
                                onChange={(e) => form.setData('budget_sgd', e.target.value)}
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Stage">
                            <SelectInput
                                value={form.data.stage}
                                onChange={(e) => form.setData('stage', e.target.value)}
                            >
                                {stages.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Priority">
                            <SelectInput
                                value={form.data.priority}
                                onChange={(e) => form.setData('priority', e.target.value)}
                            >
                                {priorities.map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Source">
                            <SelectInput
                                value={form.data.source}
                                onChange={(e) => form.setData('source', e.target.value)}
                            >
                                {sources.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Assigned consultant">
                            <SelectInput
                                value={form.data.assigned_id}
                                onChange={(e) => form.setData('assigned_id', e.target.value)}
                            >
                                <option value="">Unassigned</option>
                                {team.map((member) => (
                                    <option key={member.id} value={member.id}>
                                        {member.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Next follow-up date">
                            <TextInput
                                type="date"
                                value={form.data.next_follow_up_date}
                                onChange={(e) => form.setData('next_follow_up_date', e.target.value)}
                            />
                        </Field>
                    </div>
                    <Field label="Consultation notes">
                        <TextArea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            placeholder="Key collection date, E0 plywood requests, smart home scope..."
                        />
                    </Field>
                    <div className="flex items-center justify-end gap-3 border-t border-stone-line pt-4 mt-2">
                        <Button type="button" variant="secondary" onClick={() => setDrawerOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">{editing ? 'Save lead' : 'Create lead'}</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
