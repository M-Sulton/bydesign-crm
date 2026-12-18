type IconProps = {
    className?: string;
};

const base = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    viewBox: '0 0 20 20',
    'aria-hidden': true,
};

export function IconOverview({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <rect x="3" y="3" width="6" height="8" />
            <rect x="11" y="3" width="6" height="4" />
            <rect x="11" y="9" width="6" height="8" />
            <rect x="3" y="13" width="6" height="4" />
        </svg>
    );
}

export function IconLeads({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M3 4h14l-5.5 6.5V16l-3-1.5v-4L3 4z" />
        </svg>
    );
}

export function IconClients({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <rect x="6" y="3.5" width="5" height="5" />
            <path d="M2.5 16.5v-1.5c0-2 1.8-3.5 4-3.5h4c2.2 0 4 1.5 4 3.5v1.5" />
            <path d="M14 5.5c1.5 0 2.5 1 2.5 2.3s-1 2.2-2.5 2.2" />
            <path d="M15.5 12.2c1.2.4 2 1.3 2 2.6v1.7" />
        </svg>
    );
}

export function IconProjects({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M3 16V7l7-4 7 4v9H3z" />
            <path d="M7 16v-5h6v5" />
            <path d="M10 3v4" />
        </svg>
    );
}

export function IconSiteOps({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <rect x="2.5" y="5.5" width="10.5" height="7" />
            <path d="M13 8l4.5-2v6L13 10" />
            <path d="M5.5 15.5h5" />
            <path d="M8 12.5v3" />
        </svg>
    );
}

export function IconQuotes({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M4.5 2.5h8l3 3v12h-11v-15z" />
            <path d="M12.5 2.5v3h3" />
            <path d="M7 9.5h6M7 12.5h6M7 15h3.5" />
        </svg>
    );
}

export function IconCalendar({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <rect x="3" y="4.5" width="14" height="12.5" />
            <path d="M3 8h14" />
            <path d="M6.5 2.5v3M13.5 2.5v3" />
            <path d="M7 11.5h2M11 11.5h2M7 14h2" />
        </svg>
    );
}

export function IconTeam({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M10 2.5L16.5 5v5c0 4-2.8 6.5-6.5 7.5C6.3 16.5 3.5 14 3.5 10V5L10 2.5z" />
            <path d="M7.5 10l2 2 3.5-4" />
        </svg>
    );
}

export function IconPlus({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M10 4v12M4 10h12" />
        </svg>
    );
}

export function IconSearch({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <circle cx="9" cy="9" r="5" />
            <path d="M13 13l4 4" />
        </svg>
    );
}

export function IconClose({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M5 5l10 10M15 5L5 15" />
        </svg>
    );
}

export function IconMenu({ className = 'size-5' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M3 5.5h14M3 10h14M3 14.5h14" />
        </svg>
    );
}

export function IconLogout({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M12.5 3.5H4v13h8.5" />
            <path d="M8.5 10h8M13.5 7l3 3-3 3" />
        </svg>
    );
}

export function IconDownload({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M10 3v10M6.5 9.5L10 13l3.5-3.5" />
            <path d="M3.5 16h13" />
        </svg>
    );
}

export function IconPrint({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M5.5 7.5V3h9v4.5" />
            <rect x="3" y="7.5" width="14" height="6" />
            <path d="M5.5 11.5h9V17h-9v-5.5z" />
        </svg>
    );
}

export function IconCheck({ className = 'size-3.5' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M4 10.5l4 4 8-8.5" />
        </svg>
    );
}

export function IconTrash({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M3.5 5.5h13" />
            <path d="M7 5.5v-2h6v2" />
            <path d="M5.5 5.5l1 11.5h7l1-11.5" />
        </svg>
    );
}

export function IconEdit({ className = 'size-4' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M3.5 16.5h3.5l8.5-8.5-3.5-3.5-8.5 8.5v3.5z" />
            <path d="M10.5 6l3.5 3.5" />
        </svg>
    );
}

export function IconExternal({ className = 'size-3.5' }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M11 3.5h5.5V9" />
            <path d="M16.5 3.5L9 11" />
            <path d="M14.5 12v4.5H3.5V5.5H8" />
        </svg>
    );
}
