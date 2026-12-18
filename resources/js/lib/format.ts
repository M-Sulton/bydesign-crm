export function formatSGD(cents: number, showDecimals = false): string {
    const amount = cents / 100;
    return new Intl.NumberFormat('en-SG', {
        style: 'currency',
        currency: 'SGD',
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: showDecimals ? 2 : 0,
    }).format(amount);
}

export function formatDate(value: string | null | undefined): string {
    if (!value) return 'Not set';
    const raw = value.includes('T') ? value.slice(0, 10) : value;
    const parts = raw.split('-');
    if (parts.length !== 3) return value;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function whatsappUrl(phone: string | null | undefined): string {
    if (!phone) return '#';
    const digits = phone.replace(/\D/g, '');
    return `https://wa.me/${digits}`;
}

export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export function roleLabel(role: string): string {
    switch (role) {
        case 'admin':
            return 'Studio Director';
        case 'manager':
            return 'Project Manager';
        case 'designer':
            return 'Interior Designer';
        case 'staff':
            return 'Workshop & Site Staff';
        default:
            return role;
    }
}

export type Tone = 'neutral' | 'brass' | 'navy' | 'success' | 'warning' | 'danger';

export function statusTone(status: string): Tone {
    switch (status) {
        case 'Won':
        case 'Approved':
        case 'Completed':
        case 'Handover':
        case 'Online':
        case 'Installed':
        case 'Ready for Site':
        case 'Active':
            return 'success';
        case 'Quoted':
        case 'Sent':
        case 'Showroom Visit':
        case 'Scheduled':
        case 'Laminating':
        case 'Cutting':
        case 'QC Inspection':
        case 'Carpentry Fabrication':
        case 'Revised':
        case 'High':
        case 'Medium':
            return 'warning';
        case '3D Proposal':
        case '3D Concept':
        case 'Permit Submission':
        case 'Smart Home & MEP':
        case 'Hacking & Masonry':
        case 'Contacted':
        case 'Drafting':
            return 'navy';
        case 'Lost':
        case 'Rejected':
        case 'Inactive':
            return 'danger';
        case 'New':
        case 'Consultation':
            return 'brass';
        default:
            return 'neutral';
    }
}
