'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

type Contact = {
    _id?: string
    name: string
    email?: string
    phone?: string
    company?: string
}

export default function ContactsPage() {
    const router = useRouter()
    const [items, setItems] = useState<Contact[]>([])
    const [loading, setLoading] = useState(false)
    const [query, setQuery] = useState('')
    const [form, setForm] = useState<Contact>({ name: '', email: '', phone: '', company: '' })
    const [editingId, setEditingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const filtered = useMemo(() => {
        if (!query.trim()) return items
        const q = query.toLowerCase()
        return items.filter((c) =>
            [c.name, c.email ?? '', c.phone ?? '', c.company ?? '']
                .join(' ')
                .toLowerCase()
                .includes(q),
        )
    }, [items, query])

    async function fetchItems() {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch(`/api/contacts${query ? `?q=${encodeURIComponent(query)}` : ''}`, { cache: 'no-store' })
            if (!res.ok) throw new Error('Failed to fetch contacts')
            const data = await res.json()
            setItems(data?.result?.items ?? [])
        } catch (e: any) {
            setError(e.message || 'Failed to load')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('auth_token')
        if (!token) {
            router.push('/login')
            return
        }
        fetchItems()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    async function saveContact() {
        setError(null)
        try {
            const payload = { name: form.name.trim(), email: form.email?.trim(), phone: form.phone?.trim(), company: form.company?.trim() }
            if (!payload.name) throw new Error('Name is required')
            const res = await fetch(editingId ? `/api/contacts/${editingId}` : '/api/contacts', {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
                body: JSON.stringify(payload),
            })
            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                throw new Error(err.message || 'Failed to save')
            }
            setForm({ name: '', email: '', phone: '', company: '' })
            setEditingId(null)
            await fetchItems()
        } catch (e: any) {
            setError(e.message || 'Failed to save')
        }
    }

    async function deleteContact(id?: string) {
        if (!id) return
        if (!confirm('Delete this contact?')) return
        setError(null)
        try {
            const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } })
            if (!res.ok) throw new Error('Failed to delete')
            await fetchItems()
        } catch (e: any) {
            setError(e.message || 'Failed to delete')
        }
    }

    function startEdit(c: Contact) {
        setEditingId(c._id ?? null)
        setForm({ name: c.name, email: c.email, phone: c.phone, company: c.company })
    }

    return (
        <div className="min-h-screen bg-app p-6">
            <div className="mx-auto max-w-5xl">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-app">Contacts</h1>
                </div>

                <div className="mb-4 flex gap-2">
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search contacts..."
                        className="w-full rounded border border-gray-300 px-3 py-2"
                    />
                    <button onClick={fetchItems} className="rounded bg-black px-4 py-2 text-white">Search</button>
                </div>

                <div className="rounded-lg bg-surface p-4 shadow">
                    <h2 className="mb-3 font-semibold">{editingId ? 'Edit Contact' : 'Add Contact'}</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="rounded border border-app bg-surface px-3 py-2" />
                        <input value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="rounded border border-app bg-surface px-3 py-2" />
                        <input value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="rounded border border-app bg-surface px-3 py-2" />
                        <input value={form.company ?? ''} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company" className="rounded border border-app bg-surface px-3 py-2" />
                    </div>
                    <div className="mt-3 flex gap-2">
                        <button onClick={saveContact} className="rounded bg-black px-4 py-2 text-white">{editingId ? 'Update' : 'Add'}</button>
                        {editingId && (
                            <button onClick={() => { setEditingId(null); setForm({ name: '', email: '', phone: '', company: '' }) }} className="rounded border border-app px-4 py-2">Cancel</button>
                        )}
                    </div>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>

                <div className="mt-6 overflow-x-auto rounded-lg bg-surface shadow">
                    <table className="min-w-full text-sm">
                        <thead className="text-left text-muted">
                            <tr>
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Phone</th>
                                <th className="px-4 py-3">Company</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td className="px-4 py-4" colSpan={5}>Loading...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td className="px-4 py-4" colSpan={5}>No contacts</td></tr>
                            ) : (
                                filtered.map((c) => (
                                    <tr key={c._id} className="border-t border-app">
                                        <td className="px-4 py-3 font-medium">{c.name}</td>
                                        <td className="px-4 py-3">{c.email}</td>
                                        <td className="px-4 py-3">{c.phone}</td>
                                        <td className="px-4 py-3">{c.company}</td>
                                        <td className="px-4 py-3 text-right">
                                            <button onClick={() => startEdit(c)} className="mr-2 text-blue-600">Edit</button>
                                            <button onClick={() => deleteContact(c._id)} className="text-red-600">Delete</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}


