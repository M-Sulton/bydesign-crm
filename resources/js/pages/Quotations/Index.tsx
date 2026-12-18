import { useState, type FormEvent } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconPlus, IconSearch, IconTrash } from '@/components/Icons';
import { Button, Drawer, EmptyState, Field, SelectInput, StatusTag, TextArea, TextInput } from '@/components/UI';
import { formatDate, formatSGD, statusTone } from '@/lib/format';
import type { Client, Project, Quotation, SharedProps } from '@/types/crm';

type DraftItem = {
    category: string;
    description: string;
    quantity: string;
    unit: string;
    unit_price_sgd: string;
};

export default function QuotationsIndex({
    quotations,
    allCount,
    approvedTotalCents,
    openTotalCents,
    filters,
    clients,
    projects,
    statuses,
    categories,
}: {
    quotations: Quotation[];
    allCount: number;
    approvedTotalCents: number;
    openTotalCents: number;
    filters: { search: string; status: string };
    clients: Client[];
    projects: Project[];
    statuses: string[];
    categories: string[];
}) {
    const { auth } = usePage<SharedProps>().props;
    const canManage = Boolean(auth.can.manageQuotes);
    const canApprove = Boolean(auth.can.approveQuotes);

    const [search, setSearch] = useState(filters.search ?? '');
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [clientId, setClientId] = useState(clients[0] ? String(clients[0].id) : '');
    const [projectId, setProjectId] = useState('');
    const [status, setStatus] = useState('Draft');
    const [validUntil, setValidUntil] = useState('');
    const [depositPct, setDepositPct] = useState('20');
    const [notes, setNotes] = useState(
        'Protected under CaseTrust deposit bond. In-house carpentry built with E0 low-emission plywood.',
    );
    const [items, setItems] = useState<DraftItem[]>([
        {
            category: categories[2] ?? 'In-House Carpentry (E0 Plywood)',
            description: 'Custom kitchen cabinets in E0 plywood core',
            quantity: '20',
            unit: 'ft run',
            unit_price_sgd: '480',
        },
    ]);

    const subtotalCents = items.reduce((acc, it) => {
        const qty = Math.max(1, Number(it.quantity || 1));
        const price = Math.max(0, Number(it.unit_price_sgd || 0));
        return acc + Math.round(qty * price * 100);
    }, 0);
    const gstCents = Math.round((subtotalCents * 900) / 10000);
    const totalCents = subtotalCents + gstCents;

    function applyFilter(next: Partial<typeof filters>) {
        router.get(
            '/quotations',
            {
                search: next.search ?? search,
                status: next.status ?? (filters.status || 'all'),
            },
            { preserveState: true, replace: true },
        );
    }

    function updateItem(idx: number, patch: Partial<DraftItem>) {
        setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
    }

    function addRow() {
        setItems((prev) => [
            ...prev,
            {
                category: categories[0] ?? 'Preliminaries & Permits',
                description: '',
                quantity: '1',
                unit: 'lot',
                unit_price_sgd: '0',
            },
        ]);
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        router.post(
            '/quotations',
            {
                title,
                client_id: Number(clientId),
                project_id: projectId ? Number(projectId) : null,
                status,
                valid_until: validUntil || null,
                casetrust_deposit_pct: Number(depositPct || 20),
                notes: notes || null,
                items: items.map((it) => ({
                    category: it.category,
                    description: it.description,
                    quantity: Math.max(1, Number(it.quantity || 1)),
                    unit: it.unit || 'lot',
                    unit_price_sgd: Math.max(0, Number(it.unit_price_sgd || 0)),
                })),
            },
            {
                onSuccess: () => setOpen(false),
            },
        );
    }

    return (
        <AppLayout
            title="Quotations"
            subtitle={`${allCount} proposals with Singapore 9% GST calculation`}
            actions={
                canManage ? (
                    <Button onClick={() => setOpen(true)}>
                        <IconPlus className="size-4" />
                        New quotation
                    </Button>
                ) : undefined
            }
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 border border-stone-line bg-surface divide-y sm:divide-y-0 sm:divide-x divide-stone-line">
                <div className="p-5">
                    <p className="text-[12.5px] text-ink-muted">Approved quotations (incl. GST)</p>
                    <p className="mt-1 font-display text-[32px] font-semibold text-navy tabular-nums">
                        {formatSGD(approvedTotalCents, true)}
                    </p>
                </div>
                <div className="p-5">
                    <p className="text-[12.5px] text-ink-muted">Open draft & sent proposals</p>
                    <p className="mt-1 font-display text-[32px] font-semibold text-charcoal tabular-nums">
                        {formatSGD(openTotalCents, true)}
                    </p>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border border-stone-line bg-surface p-4">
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
                        placeholder="Search quote number, title, client..."
                        className="pl-9"
                    />
                </form>
                <SelectInput
                    value={filters.status || 'all'}
                    onChange={(e) => applyFilter({ status: e.target.value })}
                    className="w-auto min-w-[155px]"
                >
                    <option value="all">All statuses</option>
                    {statuses.map((st) => (
                        <option key={st} value={st}>
                            {st}
                        </option>
                    ))}
                </SelectInput>
            </div>

            {quotations.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        title="No quotations found"
                        description="Create an itemized renovation quotation with CaseTrust deposit protection and 9% GST."
                        action={canManage ? <Button onClick={() => setOpen(true)}>New quotation</Button> : undefined}
                    />
                </div>
            ) : (
                <div className="mt-6 border border-stone-line bg-surface overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                                <th className="py-3 pl-5 pr-3">Quotation</th>
                                <th className="py-3 px-3">Client</th>
                                <th className="py-3 px-3">Status</th>
                                <th className="py-3 px-3">Valid until</th>
                                <th className="py-3 px-3 text-right">Subtotal</th>
                                <th className="py-3 pl-3 pr-5 text-right">Total incl. 9% GST</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line text-[13.5px]">
                            {quotations.map((qt) => (
                                <tr key={qt.id} className="hover:bg-canvas/40 transition-colors">
                                    <td className="py-3.5 pl-5 pr-3">
                                        <Link
                                            href={`/quotations/${qt.id}`}
                                            className="font-medium text-ink hover:text-brass-ink"
                                        >
                                            {qt.title}
                                        </Link>
                                        <p className="text-[12px] text-ink-muted tabular-nums">{qt.quote_number}</p>
                                    </td>
                                    <td className="py-3.5 px-3 text-ink-muted">
                                        {qt.client ? qt.client.name : 'Unknown'}
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <StatusTag label={qt.status} tone={statusTone(qt.status)} />
                                    </td>
                                    <td className="py-3.5 px-3 text-ink-muted tabular-nums">
                                        {formatDate(qt.valid_until)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right text-ink-muted tabular-nums">
                                        {formatSGD(qt.subtotal_cents, true)}
                                    </td>
                                    <td className="py-3.5 pl-3 pr-5 text-right font-semibold text-charcoal tabular-nums">
                                        {formatSGD(qt.total_cents, true)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Drawer open={open} onClose={() => setOpen(false)} title="Create renovation quotation" wide>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field label="Quotation title" required>
                        <TextInput
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Tampines 5-Room Carpentry & Smart Lighting"
                            required
                        />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Client" required>
                            <SelectInput value={clientId} onChange={(e) => setClientId(e.target.value)} required>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Project (optional)">
                            <SelectInput value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                                <option value="">Not linked</option>
                                {projects.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.code} {p.title}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Status">
                            <SelectInput value={status} onChange={(e) => setStatus(e.target.value)}>
                                {statuses
                                    .filter((s) => s !== 'Approved' || canApprove)
                                    .map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                            </SelectInput>
                        </Field>
                        <Field label="Valid until">
                            <TextInput type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
                        </Field>
                        <Field label="CaseTrust deposit (%)">
                            <TextInput
                                type="number"
                                min="0"
                                max="100"
                                className="tabular-nums"
                                value={depositPct}
                                onChange={(e) => setDepositPct(e.target.value)}
                            />
                        </Field>
                    </div>

                    <div className="border-t border-stone-line pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-[14px] font-semibold text-charcoal">Line items</h3>
                            <Button type="button" size="sm" variant="secondary" onClick={addRow}>
                                <IconPlus className="size-3.5" />
                                Add row
                            </Button>
                        </div>

                        <div className="flex flex-col gap-3">
                            {items.map((row, idx) => (
                                <div
                                    key={idx}
                                    className="border border-stone-line bg-canvas/50 p-3 flex flex-col gap-2.5"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <SelectInput
                                            value={row.category}
                                            onChange={(e) => updateItem(idx, { category: e.target.value })}
                                            className="flex-1"
                                        >
                                            {categories.map((cat) => (
                                                <option key={cat} value={cat}>
                                                    {cat}
                                                </option>
                                            ))}
                                        </SelectInput>
                                        {items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                                                className="p-2 text-ink-muted hover:text-danger cursor-pointer"
                                                aria-label="Remove item"
                                            >
                                                <IconTrash className="size-4" />
                                            </button>
                                        )}
                                    </div>
                                    <TextInput
                                        placeholder="Scope description"
                                        value={row.description}
                                        onChange={(e) => updateItem(idx, { description: e.target.value })}
                                        required
                                    />
                                    <div className="grid grid-cols-3 gap-2">
                                        <TextInput
                                            type="number"
                                            min="1"
                                            placeholder="Qty"
                                            className="tabular-nums"
                                            value={row.quantity}
                                            onChange={(e) => updateItem(idx, { quantity: e.target.value })}
                                            required
                                        />
                                        <TextInput
                                            placeholder="Unit"
                                            value={row.unit}
                                            onChange={(e) => updateItem(idx, { unit: e.target.value })}
                                            required
                                        />
                                        <TextInput
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="Unit SGD"
                                            className="tabular-nums"
                                            value={row.unit_price_sgd}
                                            onChange={(e) => updateItem(idx, { unit_price_sgd: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border border-stone-line bg-canvas p-4 flex flex-col gap-1.5 text-[13.5px] tabular-nums">
                        <div className="flex justify-between text-ink-muted">
                            <span>Subtotal</span>
                            <span>{formatSGD(subtotalCents, true)}</span>
                        </div>
                        <div className="flex justify-between text-ink-muted">
                            <span>GST (9%)</span>
                            <span>{formatSGD(gstCents, true)}</span>
                        </div>
                        <div className="flex justify-between border-t border-stone-strong pt-2 font-semibold text-charcoal text-[15px]">
                            <span>Total (SGD)</span>
                            <span>{formatSGD(totalCents, true)}</span>
                        </div>
                    </div>

                    <Field label="Terms & CaseTrust notes">
                        <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} />
                    </Field>

                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">Create quotation</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
