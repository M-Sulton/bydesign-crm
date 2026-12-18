import type {
    ButtonHTMLAttributes,
    InputHTMLAttributes,
    ReactNode,
    SelectHTMLAttributes,
    TextareaHTMLAttributes,
} from 'react';
import { IconClose } from '@/components/Icons';
import type { Tone } from '@/lib/format';

export function Button({
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'brass';
    size?: 'sm' | 'md';
}) {
    const base =
        'inline-flex items-center justify-center gap-2 rounded-[2px] font-medium transition-[background-color,border-color,color,opacity] duration-150 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer whitespace-nowrap';
    const sizes = {
        sm: 'min-h-[36px] md:min-h-[32px] px-3 text-[13px]',
        md: 'min-h-[44px] md:min-h-[38px] px-4 text-[13.5px]',
    };
    const variants = {
        primary: 'bg-charcoal text-white border border-charcoal hover:bg-charcoal-deep',
        brass: 'bg-brass text-ink border border-brass hover:bg-[#bfa37b]',
        secondary: 'bg-surface text-ink border border-stone-strong hover:border-charcoal hover:bg-surface-muted/40',
        ghost: 'bg-transparent text-ink-muted border border-transparent hover:text-ink hover:bg-surface-muted/60',
        danger: 'bg-danger-soft text-danger border border-danger/25 hover:bg-danger hover:text-white',
    };

    return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}

export function StatusTag({ label, tone = 'neutral', live = false }: { label: string; tone?: Tone; live?: boolean }) {
    const tones: Record<Tone, string> = {
        neutral: 'bg-surface-muted text-ink-muted border-stone-line',
        brass: 'bg-brass-soft text-brass-ink border-brass/40',
        navy: 'bg-navy-soft text-navy border-navy/20',
        success: 'bg-success-soft text-success border-success/20',
        warning: 'bg-warning-soft text-warning border-warning/25',
        danger: 'bg-danger-soft text-danger border-danger/25',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 text-[12px] font-medium leading-tight whitespace-nowrap ${tones[tone]}`}
        >
            {live && <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />}
            {label}
        </span>
    );
}

export function Field({
    label,
    error,
    hint,
    required,
    htmlFor,
    children,
}: {
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    htmlFor?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
                {label}
                {required && <span className="ml-1 text-danger">*</span>}
            </label>
            {children}
            {hint && !error && <p className="text-[12px] text-ink-muted">{hint}</p>}
            {error && <p className="text-[12px] font-medium text-danger">{error}</p>}
        </div>
    );
}

const inputBase =
    'rounded-[2px] border border-stone-strong bg-surface px-3 py-2 text-[14px] text-ink placeholder:text-ink-muted/70 transition-[border-color,background-color] duration-150 focus:border-charcoal focus:outline-none min-h-[44px] md:min-h-[38px]';

export function TextInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
    const widthClass = /\bw-/.test(className) ? '' : 'w-full';
    return <input className={`${widthClass} ${inputBase} ${className}`} {...props} />;
}

export function SelectInput({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
    const widthClass = /\bw-/.test(className) ? '' : 'w-full';
    return (
        <select className={`${widthClass} ${inputBase} pr-8 ${className}`} {...props}>
            {children}
        </select>
    );
}

export function TextArea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            className={`w-full rounded-[2px] border border-stone-strong bg-surface px-3 py-2.5 text-[14px] text-ink placeholder:text-ink-muted/70 transition-[border-color] duration-150 focus:border-charcoal focus:outline-none min-h-[88px] ${className}`}
            {...props}
        />
    );
}

export function Drawer({
    open,
    onClose,
    title,
    subtitle,
    wide = false,
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    wide?: boolean;
    children: ReactNode;
}) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
            <div className="fixed inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />
            <div
                className={`animate-panel-in relative z-10 flex h-full w-full flex-col bg-surface border-l border-stone-line shadow-[0_12px_36px_rgba(34,38,42,0.18)] ${
                    wide ? 'max-w-[680px]' : 'max-w-[520px]'
                }`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-stone-line px-6 py-5">
                    <div className="min-w-0">
                        <h2 className="font-display text-[28px] font-semibold leading-tight text-charcoal">{title}</h2>
                        {subtitle && <p className="mt-1 text-[13px] text-ink-muted">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex size-10 shrink-0 items-center justify-center rounded-[2px] text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                        aria-label="Close panel"
                    >
                        <IconClose className="size-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </div>
    );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center border border-dashed border-stone-strong bg-surface px-6 py-14 text-center">
            <h3 className="font-display text-[24px] font-semibold text-charcoal">{title}</h3>
            <p className="mt-2 max-w-md text-[14px] text-ink-muted">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
