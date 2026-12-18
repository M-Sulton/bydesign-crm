import type { FormEvent } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Field, SelectInput, TextArea, TextInput } from '@/components/UI';
import type { SharedProps } from '@/types/crm';

export default function Enquire({ propertyTypes, designThemes }: { propertyTypes: string[]; designThemes: string[] }) {
    const { brand, flash } = usePage<SharedProps>().props;
    const submitted = typeof flash?.enquirySubmitted === 'string' ? flash.enquirySubmitted : null;

    const { data, setData, post, processing, errors, reset } = useForm<{
        name: string;
        phone: string;
        email: string;
        property_type: string;
        unit_type: string;
        design_theme: string;
        budget_sgd: string;
        notes: string;
        floorplan: File | null;
    }>({
        name: '',
        phone: '',
        email: '',
        property_type: propertyTypes[0] ?? 'HDB BTO',
        unit_type: '',
        design_theme: designThemes[0] ?? 'Modern Japandi',
        budget_sgd: '65000',
        notes: '',
        floorplan: null,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/enquire', {
            forceFormData: true,
            onSuccess: () => reset('name', 'phone', 'email', 'unit_type', 'notes', 'floorplan'),
        });
    }

    return (
        <div className="min-h-screen bg-canvas text-ink">
            <Head title="Enquire | By Design Works Singapore" />

            <header className="border-b border-stone-line bg-charcoal text-white">
                <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
                    <Link href="/enquire" className="flex items-center gap-3">
                        <img src={brand.logoUrl} alt="By Design Works" className="h-6 w-auto object-contain" />
                    </Link>
                    <div className="flex items-center gap-5 text-[13px]">
                        <span className="hidden sm:inline text-[#d4d6d8] tabular-nums">{brand.phone}</span>
                        <Link href="/login" className="text-brass hover:text-white transition-colors">
                            Staff sign in
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                    <section className="lg:col-span-5 flex flex-col gap-6">
                        <div>
                            <h1 className="font-display text-[40px] sm:text-[48px] font-semibold leading-[1.06] text-charcoal">
                                Start your renovation brief.
                            </h1>
                            <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
                                Share your floorplan and preferred style. Our design consultants at VERTEX review every
                                enquiry directly inside our CRM and respond with a consultation schedule.
                            </p>
                        </div>

                        <div className="overflow-hidden border border-stone-line bg-surface">
                            <img
                                src="/images/brand/blueprint-consult.jpg"
                                alt="Interior designer reviewing residential floorplan blueprint"
                                className="h-[240px] w-full object-cover"
                            />
                            <div className="p-5 border-t border-stone-line">
                                <p className="text-[13.5px] font-medium text-charcoal">Visit our showroom</p>
                                <p className="mt-1 text-[13px] text-ink-muted">{brand.address}</p>
                                <p className="mt-2 text-[13px] text-ink-muted tabular-nums">WhatsApp: {brand.phone}</p>
                                <p className="mt-0.5 text-[13px] text-ink-muted">Email: {brand.email}</p>
                                <img
                                    src={brand.badgeUrl}
                                    alt="CaseTrust and HDB Licensed Contractor HB-08-6397C"
                                    className="mt-4 h-8 w-auto object-contain"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="lg:col-span-7 border border-stone-line bg-surface p-6 sm:p-9">
                        <h2 className="font-display text-[28px] font-semibold text-charcoal">Project enquiry form</h2>
                        <p className="mt-1 text-[13.5px] text-ink-muted">
                            Enquiries feed straight into the studio lead pipeline for assignment.
                        </p>

                        {submitted && (
                            <div className="mt-5 border border-success/30 bg-success-soft px-4 py-3 text-[14px] text-success">
                                {submitted}
                            </div>
                        )}

                        <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field label="Full name" htmlFor="name" error={errors.name} required>
                                    <TextInput
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Your name"
                                    />
                                </Field>
                                <Field label="Phone / WhatsApp" htmlFor="phone" error={errors.phone} required>
                                    <TextInput
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="+65 9XXX XXXX"
                                    />
                                </Field>
                            </div>

                            <Field label="Email address" htmlFor="email" error={errors.email} required>
                                <TextInput
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="you@example.com"
                                />
                            </Field>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field
                                    label="Property type"
                                    htmlFor="property_type"
                                    error={errors.property_type}
                                    required
                                >
                                    <SelectInput
                                        id="property_type"
                                        value={data.property_type}
                                        onChange={(e) => setData('property_type', e.target.value)}
                                    >
                                        {propertyTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </SelectInput>
                                </Field>
                                <Field label="Unit & estate" htmlFor="unit_type" error={errors.unit_type}>
                                    <TextInput
                                        id="unit_type"
                                        value={data.unit_type}
                                        onChange={(e) => setData('unit_type', e.target.value)}
                                        placeholder="e.g. 4-Room BTO Tampines"
                                    />
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field label="Preferred theme" htmlFor="design_theme" error={errors.design_theme}>
                                    <SelectInput
                                        id="design_theme"
                                        value={data.design_theme}
                                        onChange={(e) => setData('design_theme', e.target.value)}
                                    >
                                        {designThemes.map((theme) => (
                                            <option key={theme} value={theme}>
                                                {theme}
                                            </option>
                                        ))}
                                    </SelectInput>
                                </Field>
                                <Field label="Estimated budget (SGD)" htmlFor="budget_sgd" error={errors.budget_sgd}>
                                    <TextInput
                                        id="budget_sgd"
                                        type="number"
                                        min="0"
                                        step="1000"
                                        className="tabular-nums"
                                        value={data.budget_sgd}
                                        onChange={(e) => setData('budget_sgd', e.target.value)}
                                    />
                                </Field>
                            </div>

                            <Field
                                label="Upload floorplan (optional)"
                                htmlFor="floorplan"
                                error={errors.floorplan}
                                hint="PDF, JPG, PNG, or WebP up to 10 MB."
                            >
                                <input
                                    id="floorplan"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) => setData('floorplan', e.target.files?.[0] ?? null)}
                                    className="w-full rounded-[2px] border border-stone-strong bg-canvas px-3 py-2 text-[13.5px] file:mr-3 file:rounded-[2px] file:border-0 file:bg-charcoal file:px-3 file:py-1.5 file:text-[12.5px] file:font-medium file:text-white cursor-pointer"
                                />
                            </Field>

                            <Field label="Project notes" htmlFor="notes" error={errors.notes}>
                                <TextArea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Share key collection date, E0 carpentry requests, smart home plans, or renovation priorities."
                                />
                            </Field>

                            <div className="pt-2">
                                <Button type="submit" disabled={processing} className="w-full sm:w-auto">
                                    {processing ? 'Submitting enquiry...' : 'Submit enquiry'}
                                </Button>
                            </div>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
}
