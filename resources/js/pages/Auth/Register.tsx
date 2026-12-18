import type { FormEvent } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Field, SelectInput, TextInput } from '@/components/UI';
import type { SharedProps } from '@/types/crm';

export default function Register() {
    const { brand } = usePage<SharedProps>().props;
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        username: '',
        email: '',
        phone: '',
        role: 'designer',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/register');
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas">
            <Head title="Create Account | By Design Works CRM" />

            <aside className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-charcoal-deep p-12 text-white">
                <img
                    src="/images/brand/hero-living-2.jpg"
                    alt="By Design Works residential living room interior"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-t from-[#22262a]/90 via-[#2f353b]/50 to-[#2f353b]/45"
                    aria-hidden="true"
                />

                <div className="relative z-10">
                    <img src={brand.logoUrl} alt="By Design Works" className="h-8 w-auto object-contain" />
                </div>

                <div className="relative z-10 max-w-lg">
                    <h1 className="font-display text-[44px] font-medium leading-[1.08] text-white">
                        Built for designers, project managers, and workshop teams.
                    </h1>
                    <p className="mt-4 text-[14.5px] leading-relaxed text-[#e6e4df]">
                        Self-registered accounts start with Interior Designer or Workshop and Site Staff permissions.
                        Studio Directors can promote roles anytime under Team & Roles.
                    </p>
                </div>

                <div className="relative z-10 border-t border-white/20 pt-5 text-[12.5px] text-[#dcdad4]">
                    {brand.address}
                </div>
            </aside>

            <main className="lg:col-span-6 flex flex-col justify-between bg-surface px-6 py-10 sm:px-12">
                <div className="flex items-center justify-between lg:hidden">
                    <div className="bg-charcoal px-3 py-2 rounded-[2px]">
                        <img src={brand.logoUrl} alt="By Design Works" className="h-5 w-auto object-contain" />
                    </div>
                </div>

                <div className="mx-auto my-auto w-full max-w-[440px] py-8">
                    <h2 className="font-display text-[36px] font-semibold leading-tight text-charcoal">
                        Register team account
                    </h2>
                    <p className="mt-2 text-[14px] text-ink-muted">Join the By Design Works studio workspace.</p>

                    <form onSubmit={submit} className="mt-7 flex flex-col gap-4">
                        <Field label="Full name" htmlFor="name" error={errors.name} required>
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="e.g. Wei Jie Lim"
                            />
                        </Field>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Username" htmlFor="username" error={errors.username} required>
                                <TextInput
                                    id="username"
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    placeholder="weijie"
                                />
                            </Field>
                            <Field label="Phone" htmlFor="phone" error={errors.phone}>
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
                                placeholder="name@bydesignworks.com"
                            />
                        </Field>

                        <Field label="Studio role" htmlFor="role" error={errors.role} required>
                            <SelectInput id="role" value={data.role} onChange={(e) => setData('role', e.target.value)}>
                                <option value="designer">Interior Designer</option>
                                <option value="staff">Workshop & Site Staff</option>
                            </SelectInput>
                        </Field>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Password" htmlFor="password" error={errors.password} required>
                                <TextInput
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Min 8 characters"
                                />
                            </Field>
                            <Field label="Confirm password" htmlFor="password_confirmation" required>
                                <TextInput
                                    id="password_confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Repeat password"
                                />
                            </Field>
                        </div>

                        <Button type="submit" disabled={processing} className="mt-2 w-full">
                            {processing ? 'Creating account...' : 'Create account'}
                        </Button>
                    </form>

                    <p className="mt-6 text-[13.5px] text-ink-muted">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-charcoal underline hover:text-brass-ink">
                            Sign in
                        </Link>
                    </p>
                </div>

                <footer className="text-[12px] text-ink-muted">© 2026 {brand.legal}</footer>
            </main>
        </div>
    );
}
