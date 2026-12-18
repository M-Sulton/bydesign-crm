import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconPrint, IconTrash } from '@/components/Icons';
import { Button, StatusTag } from '@/components/UI';
import { formatDate, formatSGD, statusTone } from '@/lib/format';
import type { Client, Project, Quotation, QuotationItem, SharedProps } from '@/types/crm';

export default function QuotationShow({
    quotation,
    client,
    project,
    items,
}: {
    quotation: Quotation;
    client: Client;
    project: Project | null;
    items: QuotationItem[];
    clients: Client[];
    projects: Project[];
    statuses: string[];
    categories: string[];
}) {
    const { auth, brand } = usePage<SharedProps>().props;
    const canApprove = Boolean(auth.can.approveQuotes);
    const canManage = Boolean(auth.can.manageQuotes);
    const canDelete = Boolean(auth.can.deleteQuotes);

    function setStatus(nextStatus: string) {
        router.put(`/quotations/${quotation.id}`, {
            title: quotation.title,
            client_id: quotation.client_id,
            project_id: quotation.project_id,
            status: nextStatus,
            valid_until: quotation.valid_until,
            casetrust_deposit_pct: quotation.casetrust_deposit_pct,
            notes: quotation.notes,
            items: [],
        });
    }

    function destroy() {
        if (!window.confirm(`Delete quotation ${quotation.quote_number}?`)) return;
        router.delete(`/quotations/${quotation.id}`);
    }

    return (
        <AppLayout
            title={quotation.quote_number}
            subtitle={quotation.title}
            actions={
                <>
                    <Link href="/quotations">
                        <Button variant="secondary">All quotations</Button>
                    </Link>
                    <Button variant="secondary" onClick={() => window.print()}>
                        <IconPrint className="size-4" />
                        Print PDF
                    </Button>
                    {canManage && quotation.status === 'Draft' && (
                        <Button variant="secondary" onClick={() => setStatus('Sent')}>
                            Mark as sent
                        </Button>
                    )}
                    {canApprove && quotation.status !== 'Approved' && (
                        <Button variant="brass" onClick={() => setStatus('Approved')}>
                            Approve quotation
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
            <article className="print-sheet mx-auto max-w-[920px] border border-stone-line bg-surface p-7 sm:p-11">
                <header className="flex flex-wrap items-start justify-between gap-6 border-b border-stone-strong pb-7">
                    <div>
                        <div className="inline-block bg-charcoal px-4 py-2.5 rounded-[2px]">
                            <img src={brand.logoUrl} alt="By Design Works" className="h-6 w-auto object-contain" />
                        </div>
                        <p className="mt-3 text-[12.5px] font-medium text-charcoal">{brand.legal}</p>
                        <p className="mt-0.5 text-[12px] text-ink-muted">{brand.address}</p>
                        <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                            {brand.phone}, {brand.email}
                        </p>
                    </div>
                    <div className="text-left sm:text-right">
                        <p className="font-display text-[34px] font-semibold leading-none text-charcoal">Quotation</p>
                        <p className="mt-2 text-[14px] font-medium text-ink tabular-nums">{quotation.quote_number}</p>
                        <div className="mt-2.5 flex sm:justify-end">
                            <StatusTag label={quotation.status} tone={statusTone(quotation.status)} />
                        </div>
                        <p className="mt-2.5 text-[12px] text-ink-muted tabular-nums">
                            Valid until {formatDate(quotation.valid_until)}
                        </p>
                    </div>
                </header>

                <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-stone-line text-[13.5px]">
                    <div>
                        <p className="text-[12px] font-medium text-ink-muted">Prepared for</p>
                        <p className="mt-1 font-semibold text-charcoal">{client.name}</p>
                        <p className="mt-0.5 text-ink-muted">{client.address || client.property_type}</p>
                        <p className="mt-0.5 text-ink-muted tabular-nums">{client.phone}</p>
                        <p className="mt-0.5 text-ink-muted">{client.email}</p>
                    </div>
                    <div className="sm:text-right">
                        <p className="text-[12px] font-medium text-ink-muted">Project reference</p>
                        <p className="mt-1 font-semibold text-charcoal">{quotation.title}</p>
                        {project && (
                            <p className="mt-0.5 text-ink-muted tabular-nums">
                                {project.code}, {project.design_theme}
                            </p>
                        )}
                        <p className="mt-2 text-[12px] text-navy font-medium">
                            CaseTrust deposit protection: {quotation.casetrust_deposit_pct}%
                        </p>
                    </div>
                </section>

                <section className="overflow-x-auto py-6">
                    <table className="w-full min-w-[640px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-strong text-[12px] font-medium text-ink-muted">
                                <th className="py-2.5 pr-3">Category & description</th>
                                <th className="py-2.5 px-3 text-right">Qty</th>
                                <th className="py-2.5 px-3">Unit</th>
                                <th className="py-2.5 px-3 text-right">Unit price</th>
                                <th className="py-2.5 pl-3 text-right">Amount (SGD)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line text-[13.5px]">
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td className="py-3.5 pr-3">
                                        <p className="font-medium text-charcoal">{item.category}</p>
                                        <p className="mt-0.5 text-[13px] text-ink-muted">{item.description}</p>
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums">{item.quantity}</td>
                                    <td className="py-3.5 px-3 text-ink-muted">{item.unit}</td>
                                    <td className="py-3.5 px-3 text-right tabular-nums">
                                        {formatSGD(item.unit_price_cents, true)}
                                    </td>
                                    <td className="py-3.5 pl-3 text-right font-medium tabular-nums">
                                        {formatSGD(item.line_total_cents, true)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-stone-strong pt-6">
                    <div className="max-w-md">
                        <p className="text-[12px] font-medium text-charcoal">Terms & material warranty</p>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
                            {quotation.notes ||
                                'Protected under CaseTrust deposit bond. All built-in carpentry fabricated in-house using E0 low-emission plywood.'}
                        </p>
                        <img
                            src={brand.badgeUrl}
                            alt="CaseTrust and HDB Licensed Contractor HB-08-6397C"
                            className="mt-4 h-7 w-auto object-contain"
                        />
                    </div>
                    <dl className="w-full sm:w-[270px] flex flex-col gap-2 text-[14px] tabular-nums">
                        <div className="flex justify-between text-ink-muted">
                            <dt>Subtotal</dt>
                            <dd>{formatSGD(quotation.subtotal_cents, true)}</dd>
                        </div>
                        <div className="flex justify-between text-ink-muted">
                            <dt>GST ({quotation.gst_rate_bps / 100}%)</dt>
                            <dd>{formatSGD(quotation.gst_cents, true)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-charcoal pt-2.5 text-[17px] font-semibold text-charcoal">
                            <dt>Grand total</dt>
                            <dd>{formatSGD(quotation.total_cents, true)}</dd>
                        </div>
                    </dl>
                </section>
            </article>
        </AppLayout>
    );
}
