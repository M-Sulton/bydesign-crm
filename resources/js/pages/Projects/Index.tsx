import { useState, type FormEvent } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconPlus, IconSearch } from '@/components/Icons';
import { Button, Drawer, EmptyState, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatDate, formatSGD, statusTone } from '@/lib/format';
import type { Client, Project, SharedProps, TeamMember } from '@/types/crm';

type Props = {
    projects: Project[];
    allCount: number;
    totalContractCents: number;
    stageCounts: Record<string, number>;
    filters: { search: string; stage: string; scope: string };
    clients: Client[];
    team: TeamMember[];
    propertyTypes: string[];
    designThemes: string[];
    stages: string[];
    cctvStatuses: string[];
    carpentryStatuses: string[];
    coverImages: string[];
};

export default function ProjectsIndex({
    projects,
    allCount,
    totalContractCents,
    filters,
    clients,
    team,
    propertyTypes,
    designThemes,
    stages,
    cctvStatuses,
    carpentryStatuses,
    coverImages,
}: Props) {
    const { auth } = usePage<SharedProps>().props;
    const canManage = Boolean(auth.can.manageProjects);

    const [search, setSearch] = useState(filters.search ?? '');
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        title: '',
        client_id: clients[0] ? String(clients[0].id) : '',
        designer_id: auth.user ? String(auth.user.id) : '',
        manager_id: '',
        property_type: propertyTypes[0] ?? 'HDB BTO',
        design_theme: designThemes[0] ?? 'Modern Japandi',
        address: '',
        stage: 'Consultation',
        contract_value_sgd: '65000',
        progress: '10',
        start_date: '',
        target_handover_date: '',
        cover_image: coverImages[0] ?? '/images/brand/hero-minimalist.jpg',
        hdb_permit_ref: '',
        e0_plywood: true,
        site_cctv_active: false,
        site_cctv_status: 'Scheduled',
        smart_home_enabled: false,
        carpentry_status: 'Pending',
        notes: '',
    });

    function applyFilter(next: Partial<typeof filters>) {
        router.get(
            '/projects',
            {
                search: next.search ?? search,
                stage: next.stage ?? (filters.stage || 'all'),
                scope: next.scope ?? (filters.scope || 'all'),
            },
            { preserveState: true, replace: true },
        );
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        router.post(
            '/projects',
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
                notes: form.notes || null,
            },
            { onSuccess: () => setOpen(false) },
        );
    }

    return (
        <AppLayout
            title="Design & build projects"
            subtitle={`${allCount} portfolio engagements, ${formatSGD(totalContractCents)} total contract value`}
            actions={
                canManage ? (
                    <Button onClick={() => setOpen(true)}>
                        <IconPlus className="size-4" />
                        New project
                    </Button>
                ) : undefined
            }
        >
            <div className="flex flex-wrap items-center gap-3 border border-stone-line bg-surface p-4">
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
                        placeholder="Search project, code, estate, theme..."
                        className="pl-9"
                    />
                </form>

                <SelectInput
                    value={filters.stage || 'all'}
                    onChange={(e) => applyFilter({ stage: e.target.value })}
                    className="w-auto min-w-[175px]"
                >
                    <option value="all">All stages</option>
                    {stages.map((st) => (
                        <option key={st} value={st}>
                            {st}
                        </option>
                    ))}
                </SelectInput>

                <SelectInput
                    value={filters.scope || 'all'}
                    onChange={(e) => applyFilter({ scope: e.target.value })}
                    className="w-auto min-w-[155px]"
                >
                    <option value="all">All specs</option>
                    <option value="cctv">Site CCTV active</option>
                    <option value="smart_home">Smart Home</option>
                    <option value="e0">E0 Plywood</option>
                </SelectInput>
            </div>

            {projects.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        title="No projects match your filter"
                        description="Clear filters or create a new design and build engagement."
                    />
                </div>
            ) : (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <Link
                            key={project.id}
                            href={`/projects/${project.id}`}
                            className="group border border-stone-line bg-surface flex flex-col overflow-hidden hover:border-charcoal transition-colors"
                        >
                            <div className="relative h-48 w-full overflow-hidden bg-surface-muted">
                                <img
                                    src={project.cover_image || '/images/brand/hero-minimalist.jpg'}
                                    alt={project.title}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                    <StatusTag label={project.stage} tone={statusTone(project.stage)} />
                                    {project.site_cctv_status === 'Online' && (
                                        <StatusTag label="CCTV Live" tone="success" live />
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <h2 className="font-display text-[23px] font-semibold leading-tight text-charcoal group-hover:text-brass-ink truncate">
                                            {project.title}
                                        </h2>
                                        <p className="mt-1 text-[12.5px] text-ink-muted truncate">
                                            {project.code}, {project.design_theme}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-3 text-[13px] text-ink-muted truncate">
                                    {project.client ? project.client.name : 'Unassigned'}
                                </p>

                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {project.e0_plywood && <StatusTag label="E0 Plywood" tone="neutral" />}
                                    {project.smart_home_enabled && <StatusTag label="Smart Home" tone="navy" />}
                                    <StatusTag
                                        label={project.carpentry_status}
                                        tone={statusTone(project.carpentry_status)}
                                    />
                                </div>

                                <div className="mt-auto pt-4 border-t border-stone-line flex items-end justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between text-[12px] text-ink-muted tabular-nums mb-1">
                                            <span>Handover {formatDate(project.target_handover_date)}</span>
                                            <span>{project.progress}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-surface-muted overflow-hidden">
                                            <div
                                                className="h-full bg-charcoal"
                                                style={{ width: `${project.progress}%` }}
                                            />
                                        </div>
                                    </div>
                                    <p className="text-[14.5px] font-semibold text-charcoal tabular-nums shrink-0">
                                        {formatSGD(project.contract_value_cents)}
                                    </p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <Drawer open={open} onClose={() => setOpen(false)} title="New design & build project" wide>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field label="Project title" required>
                        <TextInput
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="e.g. Tampines 5-Room BTO Residence"
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Client" required>
                            <SelectInput
                                value={form.client_id}
                                onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                                required
                            >
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Contract value (SGD)" required>
                            <TextInput
                                type="number"
                                min="0"
                                step="500"
                                className="tabular-nums"
                                value={form.contract_value_sgd}
                                onChange={(e) => setForm({ ...form, contract_value_sgd: e.target.value })}
                            />
                        </Field>
                    </div>
                    <Field label="Site address" required>
                        <TextInput
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Property type">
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
                        <Field label="Design theme">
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
                        <Field label="HDB / MCST permit">
                            <TextInput
                                value={form.hdb_permit_ref}
                                onChange={(e) => setForm({ ...form, hdb_permit_ref: e.target.value })}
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
                        <Field label="Carpentry workshop status">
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
                    <div className="flex flex-wrap gap-5 pt-1 text-[13.5px]">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.e0_plywood}
                                onChange={(e) => setForm({ ...form, e0_plywood: e.target.checked })}
                                className="size-4 accent-[#41484f]"
                            />
                            E0 Plywood standard
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.smart_home_enabled}
                                onChange={(e) => setForm({ ...form, smart_home_enabled: e.target.checked })}
                                className="size-4 accent-[#41484f]"
                            />
                            Smart home integration
                        </label>
                    </div>
                    <Field label="Cover photo (By Design Works archive)">
                        <div className="grid grid-cols-5 gap-2">
                            {coverImages.map((img) => (
                                <button
                                    key={img}
                                    type="button"
                                    onClick={() => setForm({ ...form, cover_image: img })}
                                    className={`overflow-hidden border-2 cursor-pointer ${
                                        form.cover_image === img ? 'border-charcoal' : 'border-transparent'
                                    }`}
                                >
                                    <img src={img} alt="" className="h-12 w-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </Field>
                    <Field label="Notes">
                        <TextArea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </Field>
                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Create project</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
