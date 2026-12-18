import { useState, type FormEvent } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconPlus, IconSearch } from '@/components/Icons';
import { Button, Drawer, EmptyState, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatSGD, statusTone, whatsappUrl } from '@/lib/format';
import type { Client, SharedProps, TeamMember } from '@/types/crm';

type ClientProps = {
    clients: Client[];
    allCount: number;
    contractTotals: Record<number, number>;
    filters: { search: string; status: string };
    team: TeamMember[];
    propertyTypes: string[];
    designThemes: string[];
    sources: string[];
    statuses: string[];
};

export default function ClientsIndex({
    clients,
    allCount,
    contractTotals,
    filters,
    team,
    propertyTypes,
    designThemes,
    sources,
    statuses,
}: ClientProps) {
    const { auth } = usePage<SharedProps>().props;
    const canManage = Boolean(auth.can.manageClients);

    const [search, setSearch] = useState(filters.search ?? '');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [data, setData] = useState({
        name: '',
        company: '',
        email: '',
        phone: '',
        whatsapp: '',
        property_type: propertyTypes[0] ?? 'HDB BTO',
        address: '',
        preferred_theme: designThemes[0] ?? 'Modern Japandi',
        source: sources[0] ?? 'Website Enquire',
        status: 'Active',
        owner_id: auth.user ? String(auth.user.id) : '',
        notes: '',
    });

    function applyFilter(next: Partial<typeof filters>) {
        router.get(
            '/clients',
            {
                search: next.search ?? search,
                status: next.status ?? (filters.status || 'all'),
            },
            { preserveState: true, replace: true },
        );
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        router.post(
            '/clients',
            {
                ...data,
                company: data.company || null,
                whatsapp: data.whatsapp || data.phone,
                address: data.address || null,
                preferred_theme: data.preferred_theme || null,
                owner_id: data.owner_id ? Number(data.owner_id) : null,
                notes: data.notes || null,
            },
            {
                onSuccess: () => setDrawerOpen(false),
            },
        );
    }

    return (
        <AppLayout
            title="Clients"
            subtitle={`${allCount} homeowner and commercial accounts`}
            actions={
                canManage ? (
                    <Button onClick={() => setDrawerOpen(true)}>
                        <IconPlus className="size-4" />
                        New client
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
                        placeholder="Search client name, code, address..."
                        className="pl-9"
                    />
                </form>

                <SelectInput
                    value={filters.status || 'all'}
                    onChange={(e) => applyFilter({ status: e.target.value })}
                    className="w-auto min-w-[150px]"
                    aria-label="Filter by status"
                >
                    <option value="all">All statuses</option>
                    {statuses.map((st) => (
                        <option key={st} value={st}>
                            {st}
                        </option>
                    ))}
                </SelectInput>
            </div>

            {clients.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        title="No clients found"
                        description="Convert an active enquiry or add a homeowner directly."
                        action={canManage ? <Button onClick={() => setDrawerOpen(true)}>New client</Button> : undefined}
                    />
                </div>
            ) : (
                <div className="mt-6 border border-stone-line bg-surface overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                                <th className="py-3 pl-5 pr-3">Client</th>
                                <th className="py-3 px-3">Property</th>
                                <th className="py-3 px-3">Contact</th>
                                <th className="py-3 px-3">Status</th>
                                <th className="py-3 px-3">Projects</th>
                                <th className="py-3 pl-3 pr-5 text-right">Contract total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line text-[13.5px]">
                            {clients.map((client) => (
                                <tr key={client.id} className="hover:bg-canvas/40 transition-colors">
                                    <td className="py-3.5 pl-5 pr-3">
                                        <Link
                                            href={`/clients/${client.id}`}
                                            className="font-medium text-ink hover:text-brass-ink"
                                        >
                                            {client.name}
                                        </Link>
                                        <p className="text-[12px] text-ink-muted tabular-nums">{client.code}</p>
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <p className="text-ink">{client.property_type}</p>
                                        <p className="text-[12px] text-ink-muted truncate max-w-[220px]">
                                            {client.address || client.preferred_theme || 'TBD'}
                                        </p>
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <a
                                            href={whatsappUrl(client.whatsapp || client.phone)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-ink hover:text-brass-ink tabular-nums"
                                        >
                                            {client.phone}
                                        </a>
                                        <p className="text-[12px] text-ink-muted">{client.email}</p>
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <StatusTag label={client.status} tone={statusTone(client.status)} />
                                    </td>
                                    <td className="py-3.5 px-3 text-ink-muted tabular-nums">
                                        {client.projects ? client.projects.length : 0}
                                    </td>
                                    <td className="py-3.5 pl-3 pr-5 text-right font-medium text-ink tabular-nums">
                                        {formatSGD(contractTotals[client.id] ?? 0)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="New client profile">
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field label="Client name" required>
                        <TextInput
                            value={data.name}
                            onChange={(e) => setData({ ...data, name: e.target.value })}
                            required
                        />
                    </Field>
                    <Field label="Company (commercial only)">
                        <TextInput
                            value={data.company}
                            onChange={(e) => setData({ ...data, company: e.target.value })}
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Email" required>
                            <TextInput
                                type="email"
                                value={data.email}
                                onChange={(e) => setData({ ...data, email: e.target.value })}
                                required
                            />
                        </Field>
                        <Field label="Phone / WhatsApp" required>
                            <TextInput
                                value={data.phone}
                                onChange={(e) => setData({ ...data, phone: e.target.value })}
                                required
                            />
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Property type">
                            <SelectInput
                                value={data.property_type}
                                onChange={(e) => setData({ ...data, property_type: e.target.value })}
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
                                value={data.preferred_theme}
                                onChange={(e) => setData({ ...data, preferred_theme: e.target.value })}
                            >
                                {designThemes.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <Field label="Property address">
                        <TextInput
                            value={data.address}
                            onChange={(e) => setData({ ...data, address: e.target.value })}
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Status">
                            <SelectInput
                                value={data.status}
                                onChange={(e) => setData({ ...data, status: e.target.value })}
                            >
                                {statuses.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Lead consultant">
                            <SelectInput
                                value={data.owner_id}
                                onChange={(e) => setData({ ...data, owner_id: e.target.value })}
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
                        <TextArea value={data.notes} onChange={(e) => setData({ ...data, notes: e.target.value })} />
                    </Field>
                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setDrawerOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Create client</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
