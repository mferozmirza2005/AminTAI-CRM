'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Task = { _id?: string; title: string; completed: boolean; dueDate?: string; contactId?: string; dealId?: string }
type Contact = { _id: string; name: string }
type Deal = { _id: string; title: string }

export default function TasksPage() {
    const router = useRouter()
    const [tasks, setTasks] = useState<Task[]>([])
    const [contacts, setContacts] = useState<Contact[]>([])
    const [deals, setDeals] = useState<Deal[]>([])
    const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all')
    const [form, setForm] = useState<Task>({ title: '', completed: false, contactId: '', dealId: '', dueDate: '' })
    const [editingId, setEditingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    async function load() {
        const headers = { Authorization: `Bearer ${localStorage.getItem('auth_token')}` }
        const [tRes, cRes, dRes] = await Promise.all([
            fetch(`/api/tasks?status=${filter}`, { cache: 'no-store', headers }),
            fetch('/api/contacts', { cache: 'no-store', headers }),
            fetch('/api/deals', { cache: 'no-store', headers }),
        ])
        const tData = await tRes.json();
        const cData = await cRes.json();
        const dData = await dRes.json();
        setTasks(tData?.result?.items ?? [])
        setContacts((cData?.result?.items ?? []).map((c: any) => ({ _id: c._id, name: c.name })))
        setDeals((dData?.result?.items ?? []).map((d: any) => ({ _id: d._id, title: d.title })))
    }

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (!token) { router.push('/login'); return }
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter])

    async function save() {
        try {
            const payload = {
                title: form.title.trim(),
                completed: Boolean(form.completed),
                contactId: form.contactId || undefined,
                dealId: form.dealId || undefined,
                dueDate: form.dueDate || undefined,
            }
            const res = await fetch(editingId ? `/api/tasks/${editingId}` : '/api/tasks', {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
                body: JSON.stringify(payload),
            })
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err?.message || 'Failed to save')
            }
            setForm({ title: '', completed: false, contactId: '', dealId: '', dueDate: '' })
            setEditingId(null)
            await load()
        } catch (e: any) { setError(e.message || 'Failed to save') }
    }

    async function remove(id?: string) {
        if (!id) return;
        if (!confirm('Delete this task?')) return;
        const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } })
        if (res.ok) load();
    }

    return (
        <div className="min-h-screen bg-app p-6">
            <div className="mx-auto max-w-5xl">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-app">Tasks</h1>
                </div>

                <div className="mb-4 flex gap-2">
                    <select value={filter} onChange={(e) => setFilter(e.target.value as any)} className="rounded border border-app bg-surface px-3 py-2">
                        <option value="all">All</option>
                        <option value="open">Open</option>
                        <option value="done">Completed</option>
                    </select>
                </div>

                <div className="rounded-lg bg-surface p-4 shadow">
                    <h2 className="mb-3 font-semibold">{editingId ? 'Edit Task' : 'Add Task'}</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded border border-app bg-surface px-3 py-2" />
                        <input type="date" value={form.dueDate ?? ''} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="rounded border border-app bg-surface px-3 py-2" />
                        <select value={form.contactId ?? ''} onChange={(e) => setForm({ ...form, contactId: e.target.value })} className="rounded border border-app bg-surface px-3 py-2">
                            <option value="">Contact (optional)</option>
                            {contacts.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <select value={form.dealId ?? ''} onChange={(e) => setForm({ ...form, dealId: e.target.value })} className="rounded border border-app bg-surface px-3 py-2">
                            <option value="">Deal (optional)</option>
                            {deals.map((d) => <option key={d._id} value={d._id}>{d.title}</option>)}
                        </select>
                        <button onClick={save} className="rounded bg-black px-4 py-2 text-white">{editingId ? 'Update' : 'Add'}</button>
                    </div>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>

                <div className="mt-6 overflow-x-auto rounded-lg bg-surface shadow">
                    <table className="min-w-full text-sm">
                        <thead className="text-left text-muted">
                            <tr>
                                <th className="px-4 py-3">Title</th>
                                <th className="px-4 py-3">Due</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Contact</th>
                                <th className="px-4 py-3">Deal</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.length === 0 ? (
                                <tr><td className="px-4 py-4" colSpan={6}>No tasks</td></tr>
                            ) : tasks.map((t) => (
                                <tr key={t._id} className="border-t border-app">
                                    <td className="px-4 py-3 font-medium">{t.title}</td>
                                    <td className="px-4 py-3">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</td>
                                    <td className="px-4 py-3">{t.completed ? 'Done' : 'Open'}</td>
                                    <td className="px-4 py-3">{contacts.find(c => c._id === t.contactId)?.name ?? '-'}</td>
                                    <td className="px-4 py-3">{deals.find(d => d._id === t.dealId)?.title ?? '-'}</td>
                                    <td className="px-4 py-3 text-right">
                                        <button className="mr-3 text-blue-600" onClick={() => { setEditingId(t._id ?? null); setForm({ title: t.title, completed: t.completed, contactId: t.contactId, dealId: t.dealId, dueDate: t.dueDate }) }}>Edit</button>
                                        <button className="text-red-600" onClick={() => remove(t._id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}


