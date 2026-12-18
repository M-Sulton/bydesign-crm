import { Link } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { Button, StatusTag } from '@/components/UI';
import { formatDate, formatSGD, statusTone } from '@/lib/format';
import type { Activity, Lead, Project } from '@/types/crm';

type StageMetric = {
    stage: string;
    count: number;
    value_cents: number;
};

type DashboardProps = {
    today: string;
    metrics: {
        openLeadCount: number;
        openPipelineCents: number;
        activeProjectCount: number;
        totalProjectCount: number;
        activeContractCents: number;
        approvedQuoteCents: number;
        pendingQuotes: number;
        cctvOnlineCount: number;
        smartHomeCount: number;
        e0PlywoodCount: number;
        overdueActivities: number;
    };
    pipelineStages: StageMetric[];
    activeProjects: Project[];
    recentLeads: Lead[];
    upcomingTasks: Activity[];
};

export default function Dashboard({
    today,
    metrics,
    pipelineStages,
    activeProjects,
    recentLeads,
    upcomingTasks,
}: DashboardProps) {
    const maxStageValue = Math.max(...pipelineStages.map((s) => s.value_cents), 1);

    return (
        <AppLayout
            title="Studio overview"
            subtitle={`VERTEX showroom operations, ${formatDate(today)}`}
            actions={
                <>
                    <Link href="/enquire">
                        <Button variant="secondary">Enquiry form</Button>
                    </Link>
                    <Link href="/leads">
                        <Button>Manage leads</Button>
                    </Link>
                </>
            }
        >
            <section className="relative overflow-hidden border border-stone-line bg-charcoal-deep text-white">
                <img
                    src="/images/brand/hero-minimalist.jpg"
                    alt="By Design Works modern minimalist living space"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-r from-[#22262a]/92 via-[#2f353b]/76 to-[#2f353b]/40"
                    aria-hidden="true"
                />
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 items-end">
                    <div className="lg:col-span-7">
                        <h2 className="font-display text-[32px] sm:text-[38px] font-medium leading-[1.1] text-white">
                            Active design and build portfolio
                        </h2>
                        <p className="mt-2.5 max-w-xl text-[14px] leading-relaxed text-[#e3e1dc]">
                            {metrics.activeProjectCount} active renovations underway with {metrics.cctvOnlineCount} site
                            CCTV feeds online and {metrics.e0PlywoodCount} projects specified with low-emission E0
                            plywood carpentry.
                        </p>
                    </div>
                    <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-6 border-t border-white/15 pt-4 lg:border-t-0 lg:pt-0">
                        <div>
                            <p className="text-[12px] text-[#d5d3cd]">Active contracts</p>
                            <p className="mt-0.5 text-[24px] font-semibold text-brass tabular-nums">
                                {formatSGD(metrics.activeContractCents)}
                            </p>
                        </div>
                        <div>
                            <p className="text-[12px] text-[#d5d3cd]">Open lead pipeline</p>
                            <p className="mt-0.5 text-[24px] font-semibold text-white tabular-nums">
                                {formatSGD(metrics.openPipelineCents)}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mt-6 grid grid-cols-2 lg:grid-cols-4 border border-stone-line bg-surface divide-y lg:divide-y-0 lg:divide-x divide-stone-line">
                <Link href="/leads" className="p-5 hover:bg-canvas/60 transition-colors">
                    <p className="text-[12.5px] text-ink-muted">Open enquiries</p>
                    <p className="mt-1.5 font-display text-[34px] font-semibold leading-none text-charcoal tabular-nums">
                        {metrics.openLeadCount}
                    </p>
                    <p className="mt-2 text-[12px] text-ink-muted">Across consultation stages</p>
                </Link>
                <Link href="/quotations" className="p-5 hover:bg-canvas/60 transition-colors">
                    <p className="text-[12.5px] text-ink-muted">Approved quotes</p>
                    <p className="mt-1.5 font-display text-[34px] font-semibold leading-none text-navy tabular-nums">
                        {formatSGD(metrics.approvedQuoteCents)}
                    </p>
                    <p className="mt-2 text-[12px] text-ink-muted">{metrics.pendingQuotes} awaiting sign-off</p>
                </Link>
                <Link href="/site-ops" className="p-5 hover:bg-canvas/60 transition-colors">
                    <p className="text-[12.5px] text-ink-muted">Site CCTV online</p>
                    <p className="mt-1.5 font-display text-[34px] font-semibold leading-none text-charcoal tabular-nums">
                        {metrics.cctvOnlineCount}
                    </p>
                    <p className="mt-2 text-[12px] text-ink-muted">{metrics.smartHomeCount} smart home builds</p>
                </Link>
                <Link href="/activities" className="p-5 hover:bg-canvas/60 transition-colors">
                    <p className="text-[12.5px] text-ink-muted">Overdue follow-ups</p>
                    <p
                        className={`mt-1.5 font-display text-[34px] font-semibold leading-none tabular-nums ${
                            metrics.overdueActivities > 0 ? 'text-danger' : 'text-charcoal'
                        }`}
                    >
                        {metrics.overdueActivities}
                    </p>
                    <p className="mt-2 text-[12px] text-ink-muted">Due before {formatDate(today)}</p>
                </Link>
            </section>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <section className="lg:col-span-7 border border-stone-line bg-surface p-6">
                    <div className="flex items-baseline justify-between gap-4 border-b border-stone-line pb-4">
                        <h3 className="font-display text-[25px] font-semibold text-charcoal">
                            Pipeline value by stage
                        </h3>
                        <Link
                            href="/leads?view=board"
                            className="text-[13px] font-medium text-brass-ink hover:underline"
                        >
                            Open stage board
                        </Link>
                    </div>

                    <div className="mt-5 flex flex-col gap-4">
                        {pipelineStages.map((item) => {
                            const widthPct =
                                item.value_cents > 0 ? Math.max(4, (item.value_cents / maxStageValue) * 100) : 0;
                            return (
                                <div key={item.stage} className="grid grid-cols-12 items-center gap-3">
                                    <div className="col-span-4 sm:col-span-3 text-[13px] font-medium text-ink truncate">
                                        {item.stage}
                                    </div>
                                    <div className="col-span-4 sm:col-span-6">
                                        <div className="h-2.5 w-full bg-surface-muted overflow-hidden">
                                            <div
                                                className={`h-full ${item.stage === 'Won' ? 'bg-success' : 'bg-charcoal'}`}
                                                style={{ width: `${widthPct}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-span-4 sm:col-span-3 text-right tabular-nums">
                                        <span className="text-[13px] font-medium text-ink">
                                            {formatSGD(item.value_cents)}
                                        </span>
                                        <span className="ml-1.5 text-[12px] text-ink-muted">({item.count})</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="lg:col-span-5 border border-stone-line bg-surface p-6">
                    <div className="flex items-baseline justify-between gap-4 border-b border-stone-line pb-4">
                        <h3 className="font-display text-[25px] font-semibold text-charcoal">Upcoming follow-ups</h3>
                        <Link href="/activities" className="text-[13px] font-medium text-brass-ink hover:underline">
                            View schedule
                        </Link>
                    </div>

                    <ul className="mt-2 divide-y divide-stone-line">
                        {upcomingTasks.length === 0 ? (
                            <li className="py-8 text-center text-[13.5px] text-ink-muted">
                                No pending follow-ups scheduled.
                            </li>
                        ) : (
                            upcomingTasks.map((task) => {
                                const overdue = Boolean(task.scheduled_date && task.scheduled_date < today);
                                return (
                                    <li key={task.id} className="py-3.5 flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-[13.5px] font-medium text-ink truncate">{task.title}</p>
                                            <p className="mt-1 text-[12.5px] text-ink-muted">
                                                {task.type}
                                                {task.assigned ? `, ${task.assigned.name}` : ''}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right tabular-nums">
                                            <p
                                                className={`text-[12.5px] font-medium ${overdue ? 'text-danger' : 'text-ink'}`}
                                            >
                                                {formatDate(task.scheduled_date)}
                                            </p>
                                            {task.scheduled_time && (
                                                <p className="text-[11.5px] text-ink-muted">{task.scheduled_time}</p>
                                            )}
                                        </div>
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </section>
            </div>

            <section className="mt-8 border border-stone-line bg-surface">
                <div className="flex items-baseline justify-between gap-4 border-b border-stone-line px-6 py-4">
                    <h3 className="font-display text-[25px] font-semibold text-charcoal">
                        Active design & build projects
                    </h3>
                    <Link href="/projects" className="text-[13px] font-medium text-brass-ink hover:underline">
                        View all projects
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                                <th className="py-3 pl-6 pr-3">Project</th>
                                <th className="py-3 px-3">Client</th>
                                <th className="py-3 px-3">Stage</th>
                                <th className="py-3 px-3">Site & specs</th>
                                <th className="py-3 px-3">Progress</th>
                                <th className="py-3 pl-3 pr-6 text-right">Contract value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line text-[13.5px]">
                            {activeProjects.map((project) => (
                                <tr key={project.id} className="hover:bg-canvas/40 transition-colors">
                                    <td className="py-3.5 pl-6 pr-3">
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className="flex items-center gap-3 group"
                                        >
                                            <img
                                                src={project.cover_image || '/images/brand/hero-minimalist.jpg'}
                                                alt={project.title}
                                                className="size-11 shrink-0 object-cover border border-stone-line"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-medium text-ink group-hover:text-brass-ink truncate">
                                                    {project.title}
                                                </p>
                                                <p className="text-[12px] text-ink-muted tabular-nums">
                                                    {project.code}
                                                </p>
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="py-3.5 px-3 text-ink-muted">
                                        {project.client ? project.client.name : 'Unassigned'}
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <StatusTag label={project.stage} tone={statusTone(project.stage)} />
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.e0_plywood && <StatusTag label="E0" tone="neutral" />}
                                            {project.site_cctv_status === 'Online' && (
                                                <StatusTag label="CCTV Live" tone="success" live />
                                            )}
                                            {project.smart_home_enabled && <StatusTag label="Smart" tone="navy" />}
                                        </div>
                                    </td>
                                    <td className="py-3.5 px-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="h-1.5 w-20 bg-surface-muted overflow-hidden">
                                                <div
                                                    className="h-full bg-charcoal"
                                                    style={{ width: `${project.progress}%` }}
                                                />
                                            </div>
                                            <span className="text-[12.5px] text-ink-muted tabular-nums">
                                                {project.progress}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 pl-3 pr-6 text-right font-medium text-ink tabular-nums">
                                        {formatSGD(project.contract_value_cents)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="mt-8 border border-stone-line bg-surface">
                <div className="flex items-baseline justify-between gap-4 border-b border-stone-line px-6 py-4">
                    <h3 className="font-display text-[25px] font-semibold text-charcoal">Recent enquiries</h3>
                    <Link href="/leads" className="text-[13px] font-medium text-brass-ink hover:underline">
                        Open lead ledger
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                                <th className="py-3 pl-6 pr-3">Lead</th>
                                <th className="py-3 px-3">Property</th>
                                <th className="py-3 px-3">Source</th>
                                <th className="py-3 px-3">Stage</th>
                                <th className="py-3 pl-3 pr-6 text-right">Est. budget</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line text-[13.5px]">
                            {recentLeads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-canvas/40 transition-colors">
                                    <td className="py-3 pl-6 pr-3">
                                        <p className="font-medium text-ink">{lead.name}</p>
                                        <p className="text-[12px] text-ink-muted tabular-nums">{lead.code}</p>
                                    </td>
                                    <td className="py-3 px-3 text-ink-muted">
                                        {lead.property_type}
                                        {lead.unit_type ? `, ${lead.unit_type}` : ''}
                                    </td>
                                    <td className="py-3 px-3 text-ink-muted">{lead.source}</td>
                                    <td className="py-3 px-3">
                                        <StatusTag label={lead.stage} tone={statusTone(lead.stage)} />
                                    </td>
                                    <td className="py-3 pl-3 pr-6 text-right font-medium text-ink tabular-nums">
                                        {formatSGD(lead.estimated_budget_cents)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </AppLayout>
    );
}
