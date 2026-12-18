export type UserRole = 'admin' | 'manager' | 'designer' | 'staff';

export type AuthUser = {
    id: number;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    role_label: string;
    title: string | null;
    phone: string | null;
};

export type TeamMember = {
    id: number;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    title: string | null;
    phone: string | null;
    is_active: boolean;
    created_at: string;
};

export type AuthPermissions = {
    manageTeam?: boolean;
    manageLeads?: boolean;
    deleteLeads?: boolean;
    manageClients?: boolean;
    deleteClients?: boolean;
    manageProjects?: boolean;
    deleteProjects?: boolean;
    manageSiteOps?: boolean;
    manageQuotes?: boolean;
    approveQuotes?: boolean;
    deleteQuotes?: boolean;
};

export type BrandInfo = {
    name: string;
    legal: string;
    address: string;
    phone: string;
    email: string;
    license: string;
    website: string;
    logoUrl: string;
    iconUrl: string;
    badgeUrl: string;
};

export type SharedProps = {
    name: string;
    status: string | null;
    brand: BrandInfo;
    auth: {
        user: AuthUser | null;
        can: AuthPermissions;
    };
    flash?: {
        toast?: unknown;
        enquirySubmitted?: unknown;
    };
};

export type Client = {
    id: number;
    code: string;
    name: string;
    company: string | null;
    email: string;
    phone: string;
    whatsapp: string | null;
    property_type: string;
    address: string | null;
    preferred_theme: string | null;
    source: string;
    status: string;
    notes: string | null;
    owner_id: number | null;
    created_at: string;
    owner?: TeamMember | null;
    projects?: Project[];
};

export type Lead = {
    id: number;
    code: string;
    name: string;
    phone: string;
    email: string;
    property_type: string;
    unit_type: string | null;
    design_theme: string | null;
    estimated_budget_cents: number;
    source: string;
    stage: string;
    priority: string;
    assigned_id: number | null;
    client_id: number | null;
    floorplan_path: string | null;
    floorplan_name: string | null;
    next_follow_up_date: string | null;
    notes: string | null;
    created_at: string;
    assigned?: TeamMember | null;
    client?: Client | null;
};

export type ProjectMilestone = {
    id: number;
    project_id: number;
    title: string;
    phase: string;
    due_date: string | null;
    is_completed: boolean;
    sort_order: number;
    completed_at: string | null;
};

export type Project = {
    id: number;
    code: string;
    title: string;
    client_id: number;
    designer_id: number | null;
    manager_id: number | null;
    property_type: string;
    design_theme: string;
    address: string;
    stage: string;
    contract_value_cents: number;
    progress: number;
    start_date: string | null;
    target_handover_date: string | null;
    cover_image: string | null;
    hdb_permit_ref: string | null;
    e0_plywood: boolean;
    e0_cert_ref: string | null;
    site_cctv_active: boolean;
    site_cctv_ref: string | null;
    site_cctv_status: string;
    cctv_privacy_verified: boolean;
    smart_home_enabled: boolean;
    smart_home_scope: string | null;
    carpentry_status: string;
    notes: string | null;
    created_at: string;
    client?: Client | null;
    designer?: TeamMember | null;
    manager?: TeamMember | null;
    milestones?: ProjectMilestone[];
};

export type QuotationItem = {
    id: number;
    quotation_id: number;
    category: string;
    description: string;
    quantity: number;
    unit: string;
    unit_price_cents: number;
    line_total_cents: number;
    sort_order: number;
};

export type Quotation = {
    id: number;
    quote_number: string;
    title: string;
    client_id: number;
    project_id: number | null;
    created_by_id: number | null;
    status: string;
    subtotal_cents: number;
    gst_rate_bps: number;
    gst_cents: number;
    total_cents: number;
    valid_until: string | null;
    casetrust_deposit_pct: number;
    notes: string | null;
    created_at: string;
    client?: Client | null;
    project?: Project | null;
    created_by?: TeamMember | null;
};

export type Activity = {
    id: number;
    type: string;
    title: string;
    description: string | null;
    lead_id: number | null;
    client_id: number | null;
    project_id: number | null;
    assigned_id: number | null;
    created_by_id: number | null;
    scheduled_date: string | null;
    scheduled_time: string | null;
    completed_at: string | null;
    created_at: string;
    lead?: Lead | null;
    client?: Client | null;
    project?: Project | null;
    assigned?: TeamMember | null;
};
