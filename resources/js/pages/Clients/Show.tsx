import { useState, type FormEvent } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconEdit, IconExternal, IconTrash } from '@/components/Icons';
import { Button, Drawer, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatDate, formatSGD, statusTone, whatsappUrl } from '@/lib/format';
import type { Activity, Client, Project, Quotation, SharedProps, TeamMember } from '@/types/crm';

export default function ClientShow({
    client,
    projects,
    quotations,
    activities,
    totalContractCents,
    team,
    propertyTypes,
    designThemes,
    sources,
    statuses,
}: {
    client: Client;
    projects: Project[];
    quotations: Quotation[];
    activities: Activity[];
    totalContractCents: number;
    team: TeamMember[];
    propertyTypes: string[];
    designThemes: string[];
    sources: string[];
    statuses: string[];
}) {
    const { auth } = usePage<SharedProps>().props;
    const canManage = Boolean(auth.can.manageClients);
    const canDelete = Boolean(auth.can.deleteClients);

    const [editOpen, setEditOpen] = useState(false);
    const [form, setForm] = useState({
        name: client.name,
        company: client.company ?? '',
        email: client.email,
        phone: client.phone,
        whatsapp: client.whatsapp ?? client.phone,
        property_type: client.property_type,
        address: client.address ?? '',
        preferred_theme: client.preferred_theme ?? '',
        source: client.source,
        status: client.status,
        owner_id: client.owner_id ? String(client.owner_id) : '',
        notes: client.notes ?? '',
    });

    function save(e: FormEvent) {
        e.preventDefault();
        router.put(
            `/clients/${client.id}`,
            {
                ...form,
                company: form.company || null,
                whatsapp: form.whatsapp || null,
                address: form.address || null,
                preferred_theme: form.preferred_theme || null,
                owner_id: form.owner_id ? Number(form.owner_id) : null,
                notes: form.notes || null,
            },
            { onSuccess: () => setEditOpen(false) },
        );
    }

    function destroy() {
        if (!window.confirm(`Delete client ${client.name} and linked records?`)) return;
        router.delete(`/clients/${client.id}`);
    }

    return (
        <AppLayout
            title={client.name}
            subtitle={`${client.code}, ${client.property_type}`}
            actions={
                <>
                    <Link href="/clients">
                        <Button variant="secondary">All clients</Button>
                    </Link>
                    {canManage && (
                        <Button variant="secondary" onClick={() => setEditOpen(true)}>
                            <IconEdit className="size-4" />
                            Edit
                        </Button>
                    )}
                    {canDelete && (
                        <Button variant="danger" onClick={destroy}>
                            <IconTrash className="size-4" />
                            Delete
                        </Button>
                    )}
                </>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <section className="lg:col-span-4 border border-stone-line bg-surface p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-stone-line pb-4">
                        <span className="text-[13px] font-medium text-ink-muted">Profile summary</span>
                        <StatusTag label={client.status} tone={statusTone(client.status)} />
                    </div>
                    <dl className="flex flex-col gap-3.5 text-[13.5px]">
                        <div>
                            <dt className="text-[12px] text-ink-muted">Contracted value</dt>
                            <dd className="mt-0.5 font-display text-[30px] font-semibold text-charcoal tabular-nums">
                                {formatSGD(totalContractCents)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-ink-muted">Phone & WhatsApp</dt>
                            <dd className="mt-0.5">
                                <a
                                    href={whatsappUrl(client.whatsapp || client.phone)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 font-medium text-navy hover:underline tabular-nums"
                                >
                                    {client.phone}
                                    <IconExternal className="size-3.5" />
                                </a>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-ink-muted">Email</dt>
                            <dd className="mt-0.5 text-ink">{client.email}</dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-ink-muted">Property address</dt>
                            <dd className="mt-0.5 text-ink">{client.address || 'Not provided'}</dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-ink-muted">Preferred theme</dt>
                            <dd className="mt-0.5 text-ink">{client.preferred_theme || 'TBD'}</dd>
                        </div>
                        <div>
                            <dt className="text-[12px] text-ink-muted">Source</dt>
                            <dd className="mt-0.5 text-ink">{client.source}</dd>
                        </div>
                        {client.notes && (
                            <div className="border-t border-stone-line pt-3">
                                <dt className="text-[12px] text-ink-muted">Studio notes</dt>
                                <dd className="mt-1 text-ink-muted leading-relaxed">{client.notes}</dd>
                            </div>
                        )}
                    </dl>
                </section>

                <div className="lg:col-span-8 flex flex-col gap-8">
                    <section className="border border-stone-line bg-surface">
                        <header className="border-b border-stone-line px-6 py-4 flex items-center justify-between">
                            <h2 className="font-display text-[24px] font-semibold text-charcoal">
                                Design & build projects
                            </h2>
                            <span className="text-[12.5px] text-ink-muted tabular-nums">{projects.length}</span>
                        </header>
                        <div className="divide-y divide-stone-line">
                            {projects.length === 0 ? (
                                <p className="p-6 text-[13.5px] text-ink-muted">
                                    No projects linked to this client yet.
                                </p>
                            ) : (
                                projects.map((p) => (
                                    <Link
                                        key={p.id}
                                        href={`/projects/${p.id}`}
                                        className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-canvas/40 transition-colors"
                                    >
                                        <div className="flex items-center gap-4 min-w-0">
                                            <img
                                                src={p.cover_image || '/images/brand/hero-minimalist.jpg'}
                                                alt={p.title}
                                                className="size-14 object-cover border border-stone-line shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-medium text-ink truncate">{p.title}</p>
                                                <p className="text-[12.5px] text-ink-muted tabular-nums">
                                                    {p.code}, {p.design_theme}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <StatusTag label={p.stage} tone={statusTone(p.stage)} />
                                            <span className="font-medium text-ink tabular-nums">
                                                {formatSGD(p.contract_value_cents)}
                                            </span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="border border-stone-line bg-surface">
                        <header className="border-b border-stone-line px-6 py-4 flex items-center justify-between">
                            <h2 className="font-display text-[24px] font-semibold text-charcoal">Quotations</h2>
                            <span className="text-[12.5px] text-ink-muted tabular-nums">{quotations.length}</span>
                        </header>
                        <div className="divide-y divide-stone-line">
                            {quotations.length === 0 ? (
                                <p className="p-6 text-[13.5px] text-ink-muted">No quotations issued yet.</p>
                            ) : (
                                quotations.map((qt) => (
                                    <Link
                                        key={qt.id}
                                        href={`/quotations/${qt.id}`}
                                        className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-canvas/40 transition-colors"
                                    >
                                        <div>
                                            <p className="font-medium text-ink">{qt.title}</p>
                                            <p className="text-[12px] text-ink-muted tabular-nums">{qt.quote_number}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <StatusTag label={qt.status} tone={statusTone(qt.status)} />
                                            <span className="font-medium text-ink tabular-nums">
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
                            <h2 className="font-display text-[24px] font-semibold text-charcoal">Activity log</h2>
                        </header>
                        <ul className="divide-y divide-stone-line">
                            {activities.length === 0 ? (
                                <li className="p-6 text-[13.5px] text-ink-muted">
                                    No logged activities for this client.
                                </li>
                            ) : (
                                activities.map((act) => (
                                    <li key={act.id} className="px-6 py-4 flex items-start justify-between gap-4">
                                        <div>
                                            <p className="text-[13.5px] font-medium text-ink">{act.title}</p>
                                            <p className="mt-0.5 text-[12.5px] text-ink-muted">{act.type}</p>
                                        </div>
                                        <span className="text-[12.5px] text-ink-muted tabular-nums">
                                            {formatDate(act.scheduled_date)}
                                        </span>
                                    </li>
                                ))
                            )}
                        </ul>
                    </section>
                </div>
            </div>

            <Drawer open={editOpen} onClose={() => setEditOpen(false)} title="Edit client profile">
                <form onSubmit={save} className="flex flex-col gap-4">
                    <Field label="Client name" required>
                        <TextInput
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Email" required>
                            <TextInput
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </Field>
                        <Field label="Phone" required>
                            <TextInput
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                required
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        <Field label="Preferred theme">
                            <SelectInput
                                value={form.preferred_theme}
                                onChange={(e) => setForm({ ...form, preferred_theme: e.target.value })}
                            >
                                {designThemes.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <Field label="Address">
                        <TextInput
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Status">
                            <SelectInput
                                value={form.status}
                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                            >
                                {statuses.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Source">
                            <SelectInput
                                value={form.source}
                                onChange={(e) => setForm({ ...form, source: e.target.value })}
                            >
                                {sources.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Owner">
                            <SelectInput
                                value={form.owner_id}
                                onChange={(e) => setForm({ ...form, owner_id: e.target.value })}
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
                    <Field label="Notes">
                        <TextArea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </Field>
                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Save changes</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
