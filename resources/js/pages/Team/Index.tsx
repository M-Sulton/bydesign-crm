import { useState, type FormEvent } from 'react';
import { router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { IconEdit, IconPlus, IconTrash } from '@/components/Icons';
import { Button, Drawer, Field, SelectInput, StatusTag, TextInput } from '@/components/UI';
import { initials, roleLabel } from '@/lib/format';
import type { SharedProps, TeamMember } from '@/types/crm';

type RoleOption = {
    value: string;
    label: string;
    summary: string;
};

export default function TeamIndex({ members, roles }: { members: TeamMember[]; roles: RoleOption[] }) {
    const { auth } = usePage<SharedProps>().props;
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<TeamMember | null>(null);
    const [form, setForm] = useState({
        name: '',
        username: '',
        email: '',
        role: 'designer',
        title: '',
        phone: '',
        is_active: true,
        password: '',
    });

    function openCreate() {
        setEditing(null);
        setForm({
            name: '',
            username: '',
            email: '',
            role: 'designer',
            title: '',
            phone: '',
            is_active: true,
            password: '',
        });
        setOpen(true);
    }

    function openEdit(member: TeamMember) {
        setEditing(member);
        setForm({
            name: member.name,
            username: member.username,
            email: member.email,
            role: member.role,
            title: member.title ?? '',
            phone: member.phone ?? '',
            is_active: member.is_active,
            password: '',
        });
        setOpen(true);
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        if (editing) {
            router.put(
                `/team/${editing.id}`,
                {
                    name: form.name,
                    role: form.role,
                    title: form.title || null,
                    phone: form.phone || null,
                    is_active: form.is_active,
                    password: form.password || null,
                },
                { onSuccess: () => setOpen(false) },
            );
        } else {
            router.post(
                '/team',
                {
                    name: form.name,
                    username: form.username,
                    email: form.email,
                    role: form.role,
                    title: form.title || null,
                    phone: form.phone || null,
                    password: form.password,
                },
                { onSuccess: () => setOpen(false) },
            );
        }
    }

    function destroy(member: TeamMember) {
        if (!window.confirm(`Remove ${member.name} from the studio team?`)) return;
        router.delete(`/team/${member.id}`);
    }

    return (
        <AppLayout
            title="Team & roles"
            subtitle="Manage multirole access across Studio Director, Project Manager, Interior Designer, and Staff"
            actions={
                <Button onClick={openCreate}>
                    <IconPlus className="size-4" />
                    Add member
                </Button>
            }
        >
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-stone-line bg-surface divide-y md:divide-y-0 md:divide-x divide-stone-line">
                {roles.map((r) => (
                    <div key={r.value} className="p-5">
                        <p className="text-[14px] font-semibold text-charcoal">{r.label}</p>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">{r.summary}</p>
                    </div>
                ))}
            </section>

            <section className="mt-8 border border-stone-line bg-surface overflow-x-auto">
                <table className="w-full min-w-[780px] text-left border-collapse">
                    <thead>
                        <tr className="border-b border-stone-line bg-canvas/50 text-[12px] font-medium text-ink-muted">
                            <th className="py-3 pl-5 pr-3">Member</th>
                            <th className="py-3 px-3">Username</th>
                            <th className="py-3 px-3">Role</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-line text-[13.5px]">
                        {members.map((m) => (
                            <tr key={m.id} className="hover:bg-canvas/40 transition-colors">
                                <td className="py-3.5 pl-5 pr-3">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-[12px] font-semibold text-brass">
                                            {initials(m.name)}
                                        </span>
                                        <div>
                                            <p className="font-medium text-ink">{m.name}</p>
                                            <p className="text-[12px] text-ink-muted">{m.title || m.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-3.5 px-3 text-ink-muted tabular-nums">{m.username}</td>
                                <td className="py-3.5 px-3">
                                    <StatusTag
                                        label={roleLabel(m.role)}
                                        tone={m.role === 'admin' ? 'brass' : m.role === 'manager' ? 'navy' : 'neutral'}
                                    />
                                </td>
                                <td className="py-3.5 px-3">
                                    <StatusTag
                                        label={m.is_active ? 'Active' : 'Disabled'}
                                        tone={m.is_active ? 'success' : 'danger'}
                                    />
                                </td>
                                <td className="py-3.5 pl-3 pr-5">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(m)}
                                            className="flex size-8 items-center justify-center rounded-[2px] border border-stone-line text-ink-muted hover:border-charcoal hover:text-charcoal cursor-pointer"
                                            aria-label={`Edit ${m.name}`}
                                        >
                                            <IconEdit className="size-3.5" />
                                        </button>
                                        {auth.user?.id !== m.id && (
                                            <button
                                                type="button"
                                                onClick={() => destroy(m)}
                                                className="flex size-8 items-center justify-center rounded-[2px] border border-stone-line text-ink-muted hover:border-danger hover:text-danger cursor-pointer"
                                                aria-label={`Delete ${m.name}`}
                                            >
                                                <IconTrash className="size-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <Drawer
                open={open}
                onClose={() => setOpen(false)}
                title={editing ? `Edit ${editing.name}` : 'Add studio member'}
            >
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field label="Full name" required>
                        <TextInput
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </Field>
                    {!editing && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Username" required>
                                <TextInput
                                    value={form.username}
                                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                                    required
                                />
                            </Field>
                            <Field label="Email" required>
                                <TextInput
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </Field>
                        </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Role" required>
                            <SelectInput value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                                {roles.map((r) => (
                                    <option key={r.value} value={r.value}>
                                        {r.label}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Job title">
                            <TextInput
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="e.g. Senior Designer"
                            />
                        </Field>
                    </div>
                    <Field label="Phone">
                        <TextInput
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="+65 9XXX XXXX"
                        />
                    </Field>
                    <Field label={editing ? 'New password (optional)' : 'Password'} required={!editing}>
                        <TextInput
                            type="password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            placeholder="Min 8 characters"
                            required={!editing}
                        />
                    </Field>
                    {editing && (
                        <label className="flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                className="size-4 accent-[#41484f]"
                            />
                            Account active (allow login)
                        </label>
                    )}
                    <div className="flex justify-end gap-3 border-t border-stone-line pt-4">
                        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">{editing ? 'Save member' : 'Create member'}</Button>
                    </div>
                </form>
            </Drawer>
        </AppLayout>
    );
}
