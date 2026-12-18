import { useState, type FormEvent } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconCheck, IconEdit, IconPlus, IconTrash } from '@/components/Icons';
import { Button, Drawer, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatDate, formatSGD, statusTone } from '@/lib/format';
import type { Activity, Client, Project, ProjectMilestone, Quotation, SharedProps, TeamMember } from '@/types/crm';

export default function ProjectShow({
    project,
    client,
    designer,
    manager,
    milestones,
    quotations,
    activities,
    clients,
    team,
    propertyTypes,
    designThemes,
    stages,
    cctvStatuses,
    carpentryStatuses,
    coverImages,
}: {
    project: Project;
    client: Client;
    designer: TeamMember | null;
    manager: TeamMember | null;
    milestones: ProjectMilestone[];
    quotations: Quotation[];
    activities: Activity[];
    clients: Client[];
    team: TeamMember[];
    propertyTypes: string[];
    designThemes: string[];
    stages: string[];
    cctvStatuses: string[];
    carpentryStatuses: string[];
    coverImages: string[];
    activityTypes: string[];
}) {
    const { auth } = usePage<SharedProps>().props;
    const canManage = Boolean(auth.can.manageProjects);
    const canDelete = Boolean(auth.can.deleteProjects);

    const [editOpen, setEditOpen] = useState(false);
    const [newMilestone, setNewMilestone] = useState({ title: '', phase: 'Carpentry', due_date: '' });

    const [form, setForm] = useState({
        title: project.title,
        client_id: String(project.client_id),
        designer_id: project.designer_id ? String(project.designer_id) : '',
        manager_id: project.manager_id ? String(project.manager_id) : '',
        property_type: project.property_type,
        design_theme: project.design_theme,
        address: project.address,
        stage: project.stage,
        contract_value_sgd: String(Math.round(project.contract_value_cents / 100)),
        progress: String(project.progress),
        start_date: project.start_date ?? '',
        target_handover_date: project.target_handover_date ?? '',
        cover_image: project.cover_image ?? coverImages[0],
        hdb_permit_ref: project.hdb_permit_ref ?? '',
        e0_plywood: project.e0_plywood,
        e0_cert_ref: project.e0_cert_ref ?? '',
        site_cctv_active: project.site_cctv_active,
        site_cctv_ref: project.site_cctv_ref ?? '',
        site_cctv_status: project.site_cctv_status,
        smart_home_enabled: project.smart_home_enabled,
        smart_home_scope: project.smart_home_scope ?? '',
        carpentry_status: project.carpentry_status,
        notes: project.notes ?? '',
    });

    function saveProject(e: FormEvent) {
        e.preventDefault();
        router.put(
            `/projects/${project.id}`,
            {
                ...form,
                client_id: Number(form.client_id),
                designer_id: form.designer_id ? Number(form.designer_id) : null,
                manager_id: form.manager_id ? Number(form.manager_id) : null,
                contract_value_sgd: Number(form.contract_value_sgd || 0),
                progress: Number(form.progress || 0),
                start_date: form.start_date || null,
                target_handover_date: form.target_handover_date || null,
                hdb_permit_ref: form.hdb_permit_ref || null,
                e0_cert_ref: form.e0_cert_ref || null,
                site_cctv_ref: form.site_cctv_ref || null,
                smart_home_scope: form.smart_home_scope || null,
                notes: form.notes || null,
            },
            { onSuccess: () => setEditOpen(false) },
        );
    }

    function addMilestone(e: FormEvent) {
        e.preventDefault();
        if (!newMilestone.title.trim()) return;
        router.post(
            `/projects/${project.id}/milestones`,
            {
                title: newMilestone.title,
                phase: newMilestone.phase,
                due_date: newMilestone.due_date || null,
            },
            {
                onSuccess: () => setNewMilestone({ title: '', phase: 'Carpentry', due_date: '' }),
            },
        );
    }

    function toggleMilestone(m: ProjectMilestone) {
        router.put(`/projects/${project.id}/milestones/${m.id}`, {
            is_completed: !m.is_completed,
        });
    }

    function deleteMilestone(m: ProjectMilestone) {
        router.delete(`/projects/${project.id}/milestones/${m.id}`);
    }

    function destroyProject() {
        if (!window.confirm(`Delete project ${project.code} (${project.title})?`)) return;
        router.delete(`/projects/${project.id}`);
    }

    return (
        <AppLayout
            title={project.title}
            subtitle={`${project.code}, ${project.address}`}
            actions={
                <>
                    <Link href="/projects">
                        <Button variant="secondary">All projects</Button>
                    </Link>
                    {canManage && (
                        <Button variant="secondary" onClick={() => setEditOpen(true)}>
                            <IconEdit className="size-4" />
                            Edit
                        </Button>
                    )}
                    {canDelete && (
                        <Button variant="danger" onClick={destroyProject}>
                            <IconTrash className="size-4" />
                            Delete
                        </Button>
                    )}
                </>
            }
        >
            <section className="relative overflow-hidden border border-stone-line bg-charcoal-deep text-white">
                <img
                    src={project.cover_image || '/images/brand/hero-minimalist.jpg'}
                    alt={project.title}
                    className="h-[230px] w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#22262a]/90 via-[#22262a]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap gap-2 mb-2.5">
                            <StatusTag label={project.stage} tone={statusTone(project.stage)} />
                            {project.site_cctv_status === 'Online' && (
                                <StatusTag label={`CCTV ${project.site_cctv_ref || 'Online'}`} tone="success" live />
                            )}
                            {project.e0_plywood && <StatusTag label="E0 Plywood" tone="brass" />}
                        </div>
                        <p className="text-[14px] text-[#e6e4df]">
                            {project.property_type}, {project.design_theme}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[12px] text-[#d5d3cd]">Contract value</p>
                        <p className="font-display text-[34px] font-semibold leading-none text-brass tabular-nums">
                            {formatSGD(project.contract_value_cents)}
                        </p>
                    </div>
                </div>
            </section>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 flex flex-col gap-8">
                    <section className="border border-stone-line bg-surface p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-line pb-4">
                            <div>
                                <h2 className="font-display text-[25px] font-semibold text-charcoal">
                                    Renovation milestones
                                </h2>
                                <p className="text-[12.5px] text-ink-muted">
                                    Completing items recalculates overall build progress automatically.
                                </p>
                            </div>
                            <span className="font-display text-[28px] font-semibold text-charcoal tabular-nums">
                                {project.progress}%
                            </span>
                        </div>
                        <div className="mt-4 h-2 w-full bg-surface-muted overflow-hidden">
                            <div
                                className="h-full bg-charcoal transition-[width] duration-200"
                                style={{ width: `${project.progress}%` }}
                            />
                        </div>

                        <ul className="mt-4 divide-y divide-stone-line">
                            {milestones.length === 0 ? (
                                <li className="py-6 text-[13.5px] text-ink-muted">No milestones recorded yet.</li>
                            ) : (
                                milestones.map((m) => (
                                    <li key={m.id} className="py-3 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <button
                                                type="button"
                                                onClick={() => toggleMilestone(m)}
                                                className={`flex size-6 shrink-0 items-center justify-center rounded-[2px] border cursor-pointer ${
                                                    m.is_completed
                                                        ? 'border-success bg-success text-white'
                                                        : 'border-stone-strong bg-surface hover:border-charcoal'
                                                }`}
                                                aria-label={
                                                    m.is_completed
                                                        ? `Mark ${m.title} incomplete`
                                                        : `Mark ${m.title} complete`
                                                }
                                            >
                                                {m.is_completed && <IconCheck className="size-3.5" />}
                                            </button>
                                            <div className="min-w-0">
                                                <p
                                                    className={`text-[14px] ${m.is_completed ? 'line-through text-ink-muted' : 'font-medium text-ink'}`}
                                                >
                                                    {m.title}
                                                </p>
                                                <p className="text-[12px] text-ink-muted tabular-nums">
                                                    {m.phase}
                                                    {m.due_date ? `, due ${formatDate(m.due_date)}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        {canManage && (
                                            <button
                                                type="button"
                                                onClick={() => deleteMilestone(m)}
                                                className="text-ink-muted hover:text-danger p-1.5 cursor-pointer"
                                                aria-label={`Remove ${m.title}`}
                                            >
                                                <IconTrash className="size-3.5" />
                                            </button>
                                        )}
                                    </li>
                                ))
                            )}
                        </ul>

                        <form
                            onSubmit={addMilestone}
                            className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 border-t border-stone-line pt-4"
                        >
                            <div className="sm:col-span-5">
                                <TextInput
                                    value={newMilestone.title}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                                    placeholder="Add milestone task..."
                                />
                            </div>
                            <div className="sm:col-span-3">
                                <SelectInput
                                    value={newMilestone.phase}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, phase: e.target.value })}
                                >
                                    <option value="Permit">Permit</option>
                                    <option value="Masonry">Masonry</option>
                                    <option value="Carpentry">Carpentry</option>
                                    <option value="MEP">MEP</option>
                                    <option value="Site Ops">Site Ops</option>
                                    <option value="Smart Home">Smart Home</option>
                                    <option value="Handover">Handover</option>
                                </SelectInput>
                            </div>
                            <div className="sm:col-span-2">
                                <TextInput
                                    type="date"
                                    value={newMilestone.due_date}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, due_date: e.target.value })}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <Button type="submit" className="w-full">
                                    <IconPlus className="size-4" />
                                    Add
                                </Button>
                            </div>
                        </form>
                    </section>

                    <section className="border border-stone-line bg-surface">
                        <header className="border-b border-stone-line px-6 py-4 flex items-center justify-between">
                            <h2 className="font-display text-[24px] font-semibold text-charcoal">Quotations</h2>
                            <Link href="/quotations" className="text-[13px] font-medium text-brass-ink hover:underline">
                                Open quotations
                            </Link>
                        </header>
                        <div className="divide-y divide-stone-line">
                            {quotations.length === 0 ? (
                                <p className="p-6 text-[13.5px] text-ink-muted">No quotations attached yet.</p>
                            ) : (
                                quotations.map((qt) => (
                                    <Link
                                        key={qt.id}
                                        href={`/quotations/${qt.id}`}
                                        className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 hover:bg-canvas/40 transition-colors"
                                    >
                                        <div>
                                            <p className="font-medium text-ink">{qt.title}</p>
                                            <p className="text-[12px] text-ink-muted tabular-nums">{qt.quote_number}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <StatusTag label={qt.status} tone={statusTone(qt.status)} />
                                            <span className="font-medium tabular-nums">
                                                {formatSGD(qt.total_cents, true)}
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="border border-stone-line bg-surface">
                        <header className="border-b border-stone-line px-6 py-4">
                            <h2 className="font-display text-[24px] font-semibold text-charcoal">
                                Project schedule & logs
                            </h2>
                        </header>
                        <ul className="divide-y divide-stone-line">
                            {activities.length === 0 ? (
                                <li className="p-6 text-[13.5px] text-ink-muted">
                                    No scheduled visits or inspections.
                                </li>
                            ) : (
                                activities.map((act) => (
                                    <li key={act.id} className="px-6 py-4 flex items-start justify-between gap-4">
                                        <div>
                                            <p
                                                className={`text-[13.5px] font-medium ${act.completed_at ? 'line-through text-ink-muted' : 'text-ink'}`}
                                            >
                                                {act.title}
                                            </p>
                                            <p className="mt-0.5 text-[12.5px] text-ink-muted">
                                                {act.type}
                                                {act.assigned ? `, ${act.assigned.name}` : ''}
                                            </p>
                                        </div>
                                        <span className="text-[12.5px] text-ink-muted tabular-nums shrink-0">
                                            {formatDate(act.scheduled_date)}
                                        </span>
                                    </li>
                                ))
                            )}
                        </ul>
                    </section>
                </div>

                <aside className="lg:col-span-4 flex flex-col gap-6">
                    <section className="border border-stone-line bg-surface p-6">
                        <h3 className="font-display text-[23px] font-semibold text-charcoal border-b border-stone-line pb-3">
                            Project dossier
                        </h3>
                        <dl className="mt-4 flex flex-col gap-3 text-[13.5px]">
                            <div>
                                <dt className="text-[12px] text-ink-muted">Homeowner / client</dt>
                                <dd className="mt-0.5">
                                    <Link
                                        href={`/clients/${client.id}`}
                                        className="font-medium text-navy hover:underline"
                                    >
                                        {client.name}
                                    </Link>
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[12px] text-ink-muted">Interior designer</dt>
                                <dd className="mt-0.5 text-ink">{designer ? designer.name : 'Unassigned'}</dd>
                            </div>
                            <div>
                                <dt className="text-[12px] text-ink-muted">Project manager</dt>
                                <dd className="mt-0.5 text-ink">{manager ? manager.name : 'Unassigned'}</dd>
                            </div>
                            <div>
                                <dt className="text-[12px] text-ink-muted">Permit reference</dt>
                                <dd className="mt-0.5 text-ink tabular-nums">{project.hdb_permit_ref || 'Pending'}</dd>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <dt className="text-[12px] text-ink-muted">Start date</dt>
                                    <dd className="mt-0.5 text-ink tabular-nums">{formatDate(project.start_date)}</dd>
                                </div>
                                <div>
                                    <dt className="text-[12px] text-ink-muted">Handover</dt>
                                    <dd className="mt-0.5 text-ink tabular-nums">
                                        {formatDate(project.target_handover_date)}
                                    </dd>
                                </div>
                            </div>
                        </dl>
                    </section>

                    <section className="border border-stone-line bg-surface p-6">
                        <div className="flex items-baseline justify-between border-b border-stone-line pb-3">
                            <h3 className="font-display text-[23px] font-semibold text-charcoal">Site specs</h3>
                            <Link href="/site-ops" className="text-[12.5px] font-medium text-brass-ink hover:underline">
                                Manage
                            </Link>
                        </div>
                        <dl className="mt-4 flex flex-col gap-3.5 text-[13.5px]">
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-ink-muted">Carpentry workshop</dt>
                                <dd>
                                    <StatusTag
                                        label={project.carpentry_status}
                                        tone={statusTone(project.carpentry_status)}
                                    />
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-ink-muted">E0 plywood</dt>
                                <dd className="text-ink tabular-nums">
                                    {project.e0_plywood ? project.e0_cert_ref || 'Specified' : 'Standard'}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-ink-muted">Site CCTV</dt>
                                <dd>
                                    <StatusTag
                                        label={project.site_cctv_status}
                                        tone={statusTone(project.site_cctv_status)}
                                        live={project.site_cctv_status === 'Online'}
                                    />
                                </dd>
                            </div>
                            {project.smart_home_enabled && (
                                <div className="border-t border-stone-line pt-3">
                                    <dt className="text-[12px] text-ink-muted">Smart home scope</dt>
                                    <dd className="mt-1 text-ink leading-relaxed">
                                        {project.smart_home_scope || 'Smart lighting and automation enabled'}
                                    </dd>
                                </div>
                            )}
                            {project.notes && (
                                <div className="border-t border-stone-line pt-3">
                                    <dt className="text-[12px] text-ink-muted">Notes</dt>
                                    <dd className="mt-1 text-ink-muted leading-relaxed">{project.notes}</dd>
                                </div>
                            )}
                        </dl>
                    </section>
                </aside>
            </div>

            <Drawer open={editOpen} onClose={() => setEditOpen(false)} title="Edit project" wide>
                <form onSubmit={saveProject} className="flex flex-col gap-4">
                    <Field label="Title" required>
                        <TextInput
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Client">
                            <SelectInput
                                value={form.client_id}
                                onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                            >
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Stage">
                            <SelectInput
                                value={form.stage}
                                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                            >
                                {stages.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <Field label="Address" required>
                        <TextInput
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Property">
                            <SelectInput
                                value={form.property_type}
                                onChange={(e) => setForm({ ...form, property_type: e.target.value })}
                            >
                                {propertyTypes.map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Theme">
                            <SelectInput
                                value={form.design_theme}
                                onChange={(e) => setForm({ ...form, design_theme: e.target.value })}
                            >
                                {designThemes.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Contract (SGD)">
                            <TextInput
                                type="number"
                                min="0"
                                className="tabular-nums"
                                value={form.contract_value_sgd}
                                onChange={(e) => setForm({ ...form, contract_value_sgd: e.target.value })}
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Interior designer">
                            <SelectInput
                                value={form.designer_id}
                                onChange={(e) => setForm({ ...form, designer_id: e.target.value })}
                            >
                                <option value="">Unassigned</option>
                                {team.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Project manager">
                            <SelectInput
                                value={form.manager_id}
                                onChange={(e) => setForm({ ...form, manager_id: e.target.value })}
                            >
                                <option value="">Unassigned</option>
                                {team.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Start date">
                            <TextInput
                                type="date"
                                value={form.start_date}
                                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                            />
                        </Field>
                        <Field label="Target handover">
                            <TextInput
                                type="date"
                                value={form.target_handover_date}
                                onChange={(e) => setForm({ ...form, target_handover_date: e.target.value })}
                            />
                        </Field>
                        <Field label="Progress (%)">
                            <TextInput
                                type="number"
                                min="0"
                                max="100"
                                className="tabular-nums"
                                value={form.progress}
                                onChange={(e) => setForm({ ...form, progress: e.target.value })}
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Site CCTV status">
                            <SelectInput
                                value={form.site_cctv_status}
                                onChange={(e) => setForm({ ...form, site_cctv_status: e.target.value })}
                            >
                                {cctvStatuses.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Carpentry status">
                            <SelectInput
                                value={form.carpentry_status}
                                onChange={(e) => setForm({ ...form, carpentry_status: e.target.value })}
                            >
                                {carpentryStatuses.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <Field label="Notes">
                        <TextArea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </Field>
                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Save project</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
