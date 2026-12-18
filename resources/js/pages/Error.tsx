import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/UI';
import type { SharedProps } from '@/types/crm';

export default function ErrorPage({ status, message }: { status: number; message?: string }) {
    const { brand } = usePage<SharedProps>().props;
    const titles: Record<number, string> = {
        403: 'Access restricted',
        404: 'Page not found',
        419: 'Session expired',
        500: 'Something went wrong',
    };
    const descriptions: Record<number, string> = {
        403: 'Your current studio role does not have permission to view or change this resource.',
        404: 'The record or page you requested is not available or may have been moved.',
        419: 'Your form session expired. Refresh the page and try again.',
        500: 'The server encountered an unexpected error while loading this screen.',
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-canvas px-6 py-10">
            <Head title={`${status} | By Design Works CRM`} />
            <div className="mx-auto w-full max-w-lg">
                <div className="inline-block bg-charcoal px-3.5 py-2 rounded-[2px]">
                    <img src={brand.logoUrl} alt="By Design Works" className="h-5 w-auto object-contain" />
                </div>
            </div>

            <div className="mx-auto my-auto w-full max-w-lg border border-stone-line bg-surface p-8 sm:p-10">
                <p className="text-[13px] font-medium text-brass-ink tabular-nums">HTTP {status}</p>
                <h1 className="mt-2 font-display text-[38px] font-semibold leading-tight text-charcoal">
                    {titles[status] ?? 'Unable to complete request'}
                </h1>
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">
                    {message || descriptions[status] || 'Please return to your studio overview and try again.'}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                    <Link href="/dashboard">
                        <Button>Return to overview</Button>
                    </Link>
                    <Link href="/login">
                        <Button variant="secondary">Sign in page</Button>
                    </Link>
                </div>
            </div>

            <p className="mx-auto w-full max-w-lg text-[12px] text-ink-muted">{brand.address}</p>
        </div>
    );
}
