import { useState, type FormEvent } from 'react';
import { Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { Button, Drawer, Field, SelectInput, StatusTag, TextInput } from '@/components/UI';
import { statusTone } from '@/lib/format';
import type { Project } from '@/types/crm';

export default function SiteOpsIndex({
    projects,
    cctvStatuses,
    carpentryStatuses,
    summary,
}: {
    projects: Project[];
    cctvStatuses: string[];
    carpentryStatuses: string[];
    summary: {
        cctvOnline: number;
        workshopActive: number;
        e0Verified: number;
        smartHomeCount: number;
    };
}) {
    const [selected, setSelected] = useState<Project | null>(null);
    const [form, setForm] = useState({
        site_cctv_active: false,
        site_cctv_ref: '',
        site_cctv_status: 'Not Installed',
        cctv_privacy_verified: false,
        e0_plywood: true,
        e0_cert_ref: '',
        carpentry_status: 'Pending',
        smart_home_enabled: false,
        smart_home_scope: '',
    });

    function openEdit(project: Project) {
        setSelected(project);
        setForm({
            site_cctv_active: project.site_cctv_active,
            site_cctv_ref: project.site_cctv_ref ?? '',
            site_cctv_status: project.site_cctv_status,
            cctv_privacy_verified: project.cctv_privacy_verified,
            e0_plywood: project.e0_plywood,
            e0_cert_ref: project.e0_cert_ref ?? '',
            carpentry_status: project.carpentry_status,
            smart_home_enabled: project.smart_home_enabled,
            smart_home_scope: project.smart_home_scope ?? '',
        });
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        if (!selected) return;
        router.put(
            `/site-ops/${selected.id}`,
            {
                ...form,
                site_cctv_ref: form.site_cctv_ref || null,
                e0_cert_ref: form.e0_cert_ref || null,
                smart_home_scope: form.smart_home_scope || null,
            },
            { onSuccess: () => setSelected(null) },
        );
    }

    return (
        <AppLayout
            title="Site ops & workshop"
            subtitle="Renovation site CCTV, E0 plywood carpentry queue, and smart home integration"
        >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <article className="relative overflow-hidden border border-stone-line bg-charcoal-deep text-white h-[190px]">
                    <img
                        src="/images/brand/studio-about.jpg"
                        alt="Renovation site CCTV monitoring"
                        className="absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#22262a]/90 to-[#22262a]/45" />
                    <div className="relative z-10 flex h-full flex-col justify-between p-6">
                        <h2 className="font-display text-[28px] font-semibold">Renovation site CCTV</h2>
                        <div className="flex items-end justify-between gap-4">
                            <p className="text-[13px] text-[#dedcd7] max-w-sm">
                                Track camera references, online feeds, and privacy masking checks per active site.
                            </p>
                            <p className="font-display text-[36px] font-semibold leading-none text-brass tabular-nums">
                                {summary.cctvOnline}
                            </p>
                        </div>
                    </div>
                </article>

                <article className="relative overflow-hidden border border-stone-line bg-charcoal-deep text-white h-[190px]">
                    <img
                        src="/images/brand/hero-living-3.jpg"
                        alt="Smart home integration"
                        className="absolute inset-0 h-full w-full object-cover opacity-38"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#17334f]/90 to-[#22262a]/45" />
                    <div className="relative z-10 flex h-full flex-col justify-between p-6">
                        <h2 className="font-display text-[28px] font-semibold">E0 carpentry & smart home</h2>
                        <div className="flex items-end justify-between gap-4">
                            <p className="text-[13px] text-[#dedcd7] max-w-sm">
                                {summary.workshopActive} builds in Tuas workshop, {summary.e0Verified} E0 certificates
                                logged.
                            </p>
                            <p className="font-display text-[36px] font-semibold leading-none text-brass tabular-nums">
                                {summary.smartHomeCount}
                            </p>
                        </div>
                    </div>
                </article>
            </div>

            <section className="mt-8 border border-stone-line bg-surface overflow-x-auto">
                <table className="w-full min-w-[960px] text-left border-collapse">
                    <thead>
                        <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                            <th className="py-3 pl-5 pr-3">Project</th>
                            <th className="py-3 px-3">Site CCTV</th>
                            <th className="py-3 px-3">Privacy check</th>
                            <th className="py-3 px-3">Carpentry batch</th>
                            <th className="py-3 px-3">E0 cert ref</th>
                            <th className="py-3 px-3">Smart home</th>
                            <th className="py-3 pl-3 pr-5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-line text-[13.5px]">
                        {projects.map((p) => (
                            <tr key={p.id} className="hover:bg-canvas/40 transition-colors">
                                <td className="py-3.5 pl-5 pr-3">
                                    <Link
                                        href={`/projects/${p.id}`}
                                        className="font-medium text-ink hover:text-brass-ink"
                                    >
                                        {p.title}
                                    </Link>
                                    <p className="text-[12px] text-ink-muted tabular-nums">
                                        {p.code}, {p.client ? p.client.name : ''}
                                    </p>
                                </td>
                                <td className="py-3.5 px-3">
                                    <div className="flex flex-col items-start gap-1">
                                        <StatusTag
                                            label={p.site_cctv_status}
                                            tone={statusTone(p.site_cctv_status)}
                                            live={p.site_cctv_status === 'Online'}
                                        />
                                        {p.site_cctv_ref && (
                                            <span className="text-[12px] text-ink-muted tabular-nums">
                                                {p.site_cctv_ref}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="py-3.5 px-3 text-[13px] text-ink-muted">
                                    {p.cctv_privacy_verified ? 'Verified' : 'Pending'}
                                </td>
                                <td className="py-3.5 px-3">
                                    <StatusTag label={p.carpentry_status} tone={statusTone(p.carpentry_status)} />
                                </td>
                                <td className="py-3.5 px-3 text-[13px] text-ink-muted tabular-nums">
                                    {p.e0_plywood ? p.e0_cert_ref || 'Pending ref' : 'Standard'}
                                </td>
                                <td className="py-3.5 px-3">
                                    {p.smart_home_enabled ? (
                                        <span className="text-[13px] text-navy font-medium">Enabled</span>
                                    ) : (
                                        <span className="text-[13px] text-ink-muted">Not in scope</span>
                                    )}
                                </td>
                                <td className="py-3.5 pl-3 pr-5 text-right">
                                    <Button size="sm" variant="secondary" onClick={() => openEdit(p)}>
                                        Update ops
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <Drawer
                open={selected !== null}
                onClose={() => setSelected(null)}
                title={selected ? `Update ${selected.code}` : 'Update site ops'}
                subtitle={selected?.title}
            >
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <div className="border-b border-stone-line pb-4 flex flex-col gap-3">
                        <h3 className="text-[14px] font-semibold text-charcoal">Renovation site CCTV</h3>
                        <Field label="CCTV status">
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
                        <Field label="Camera reference ID">
                            <TextInput
                                value={form.site_cctv_ref}
                                onChange={(e) => setForm({ ...form, site_cctv_ref: e.target.value })}
                                placeholder="e.g. CAM-BQT-02"
                            />
                        </Field>
                        <label className="flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.cctv_privacy_verified}
                                onChange={(e) => setForm({ ...form, cctv_privacy_verified: e.target.checked })}
                                className="size-4 accent-[#41484f]"
                            />
                            Neighbour corridor & privacy blur verified
                        </label>
                    </div>

                    <div className="border-b border-stone-line pb-4 flex flex-col gap-3">
                        <h3 className="text-[14px] font-semibold text-charcoal">In-house carpentry & E0 plywood</h3>
                        <Field label="Workshop status">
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
                        <label className="flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.e0_plywood}
                                onChange={(e) => setForm({ ...form, e0_plywood: e.target.checked })}
                                className="size-4 accent-[#41484f]"
                            />
                            E0 low-emission plywood specified
                        </label>
                        <Field label="E0 batch certificate reference">
                            <TextInput
                                value={form.e0_cert_ref}
                                onChange={(e) => setForm({ ...form, e0_cert_ref: e.target.value })}
                                placeholder="e.g. BDW-E0-2612-09"
                            />
                        </Field>
                    </div>

                    <div className="flex flex-col gap-3">
                        <h3 className="text-[14px] font-semibold text-charcoal">Smart home integration</h3>
                        <label className="flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.smart_home_enabled}
                                onChange={(e) => setForm({ ...form, smart_home_enabled: e.target.checked })}
                                className="size-4 accent-[#41484f]"
                            />
                            Include smart home commissioning
                        </label>
                        <Field label="Smart home scope">
                            <TextInput
                                value={form.smart_home_scope}
                                onChange={(e) => setForm({ ...form, smart_home_scope: e.target.value })}
                                placeholder="Smart switches, blinds, hub..."
                            />
                        </Field>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setSelected(null)}>
                            Cancel
                        </Button>
                        <Button type="submit">Save site ops</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
