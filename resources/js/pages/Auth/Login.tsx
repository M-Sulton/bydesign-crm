import type { FormEvent } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Field, TextInput } from '@/components/UI';
import type { SharedProps } from '@/types/crm';

export default function Login() {
    const { brand } = usePage<SharedProps>().props;
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
        remember: false,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/login');
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas">
            <Head title="Sign In | By Design Works CRM" />

            <aside className="relative hidden lg:flex lg:col-span-7 flex-col justify-between overflow-hidden bg-charcoal-deep p-12 text-white">
                <img
                    src="/images/brand/hero-living-1.jpg"
                    alt="By Design Works bespoke kitchen island with dark walnut joinery"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-t from-[#22262a]/90 via-[#2f353b]/55 to-[#2f353b]/45"
                    aria-hidden="true"
                />

                <div className="relative z-10 flex items-center justify-between gap-4">
                    <img src={brand.logoUrl} alt="By Design Works" className="h-8 w-auto object-contain" />
                    <span className="text-[12px] text-[#e5e3de]">{brand.license}</span>
                </div>

                <div className="relative z-10 max-w-xl">
                    <h1 className="font-display text-[48px] xl:text-[56px] font-medium leading-[1.06] tracking-[-0.015em] text-white">
                        Every project has its own character.
                    </h1>
                    <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#e6e4df]">
                        Manage homeowner enquiries, CaseTrust quotations, E0 plywood carpentry schedules, and live site
                        CCTV from one studio workspace.
                    </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/20 pt-6">
                    <div>
                        <p className="text-[13px] font-medium text-white">VERTEX Showroom</p>
                        <p className="mt-1 text-[12.5px] text-[#dcdad4]">{brand.address}</p>
                        <p className="mt-1 text-[12.5px] text-[#dcdad4] tabular-nums">{brand.phone}</p>
                    </div>
                    <div className="rounded-[2px] bg-white px-3 py-2">
                        <img
                            src={brand.badgeUrl}
                            alt="CaseTrust and HDB Licensed Contractor"
                            className="h-7 w-auto object-contain"
                        />
                    </div>
                </div>
            </aside>

            <main className="lg:col-span-5 flex flex-col justify-between bg-surface px-6 py-10 sm:px-12 lg:px-14">
                <div className="flex items-center justify-between lg:hidden">
                    <div className="bg-charcoal px-3 py-2 rounded-[2px]">
                        <img src={brand.logoUrl} alt="By Design Works" className="h-5 w-auto object-contain" />
                    </div>
                    <span className="text-[12px] text-ink-muted">{brand.license}</span>
                </div>

                <div className="mx-auto my-auto w-full max-w-[390px] py-10">
                    <h2 className="font-display text-[36px] font-semibold leading-tight text-charcoal">
                        Studio sign in
                    </h2>
                    <p className="mt-2 text-[14px] text-ink-muted">
                        Use your studio username or email address to open your workspace.
                    </p>

                    <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
                        <Field label="Username or email" htmlFor="username" error={errors.username} required>
                            <TextInput
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                placeholder="bydesign"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                            />
                        </Field>

                        <Field label="Password" htmlFor="password" error={errors.password} required>
                            <TextInput
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="Enter password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                            />
                        </Field>

                        <label className="flex items-center gap-2.5 text-[13.5px] text-ink-muted cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="size-4 accent-[#41484f]"
                            />
                            Keep me signed in on this device
                        </label>

                        <Button type="submit" disabled={processing} className="mt-1 w-full">
                            {processing ? 'Signing in...' : 'Sign in to CRM'}
                        </Button>
                    </form>

                    <div className="mt-8 border-t border-stone-line pt-6 flex flex-col gap-3 text-[13.5px] text-ink-muted">
                        <p>
                            New team member?{' '}
                            <Link href="/register" className="font-medium text-charcoal underline hover:text-brass-ink">
                                Create an account
                            </Link>
                        </p>
                        <p>
                            Homeowner enquiry?{' '}
                            <Link href="/enquire" className="font-medium text-charcoal underline hover:text-brass-ink">
                                Submit project brief and floorplan
                            </Link>
                        </p>
                    </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-muted">
                    <span>© 2026 {brand.legal}</span>
                    <a href={brand.website} target="_blank" rel="noreferrer" className="hover:text-charcoal">
                        bydesignworks.com
                    </a>
                </footer>
            </main>
        </div>
    );
}
