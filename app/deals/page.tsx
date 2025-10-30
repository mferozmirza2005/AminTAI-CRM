'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

const STAGES = ['Prospect', 'Qualified', 'Proposal', 'Won', 'Lost'] as const
type Stage = typeof STAGES[number]

type Contact = { _id: string; name: string }
type Deal = { _id?: string; title: string; stage: Stage; value: number; contactId?: string }

export default function DealsPage() {
    const router = useRouter()
    const [deals, setDeals] = useState<Deal[]>([])
    const [contacts, setContacts] = useState<Contact[]>([])
    const [form, setForm] = useState<Deal>({ title: '', stage: 'Prospect', value: 0, contactId: '' })
    const [editingId, setEditingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    async function load() {
        try {
            const [dRes, cRes] = await Promise.all([
                fetch('/api/deals', { cache: 'no-store', headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } }),
                fetch('/api/contacts', { cache: 'no-store', headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } }),
            ])
            if (!dRes.ok) throw new Error('Failed to load deals')
            if (!cRes.ok) throw new Error('Failed to load contacts')
            const dData = await dRes.json()
            const cData = await cRes.json()
            setDeals(dData?.result?.items ?? [])
            setContacts((cData?.result?.items ?? []).map((c: any) => ({ _id: c._id, name: c.name })))
        } catch (e: any) {
            setError(e.message || 'Failed to load')
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('auth_token')
        if (!token) { router.push('/login'); return }
        load()
    }, [router])

    async function save() {
        setError(null)
        try {
            const payload = { ...form, value: Number(form.value), contactId: form.contactId || undefined }
            const res = await fetch(editingId ? `/api/deals/${editingId}` : '/api/deals', {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
                body: JSON.stringify(payload),
            })
            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                throw new Error(err.message || 'Failed to save')
            }
            setForm({ title: '', stage: 'Prospect', value: 0, contactId: '' })
            setEditingId(null)
            await load()
        } catch (e: any) { setError(e.message || 'Failed to save') }
    }

    async function remove(id?: string) {
        if (!id) return
        if (!confirm('Delete this deal?')) return
        try {
            const res = await fetch(`/api/deals/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } })
            if (!res.ok) throw new Error('Failed to delete')
            await load()
        } catch (e: any) { setError(e.message || 'Failed to delete') }
    }

    const byStage = useMemo(() => {
        const map: Record<Stage, Deal[]> = { Prospect: [], Qualified: [], Proposal: [], Won: [], Lost: [] }
        for (const d of deals) map[d.stage].push(d)
        return map
    }, [deals])

    return (
        <div className="min-h-screen bg-app p-6">
            <div className="mx-auto max-w-6xl">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-app">Deals</h1>
                </div>

                <div className="rounded-lg bg-surface p-4 shadow">
                    <h2 className="mb-3 font-semibold">{editingId ? 'Edit Deal' : 'Add Deal'}</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded border border-app bg-surface px-3 py-2" />
                        <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })} className="rounded border border-app bg-surface px-3 py-2">
                            {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} placeholder="Value" className="rounded border border-app bg-surface px-3 py-2" />
                        <select value={form.contactId ?? ''} onChange={(e) => setForm({ ...form, contactId: e.target.value })} className="rounded border border-app bg-surface px-3 py-2">
                            <option value="">Linked Contact (optional)</option>
                            {contacts.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <button onClick={save} className="rounded bg-black px-4 py-2 text-white">{editingId ? 'Update' : 'Add'}</button>
                    </div>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
                    {STAGES.map((s) => (
                        <div key={s} className="rounded-lg bg-surface p-3 shadow">
                            <h3 className="mb-2 font-semibold">{s}</h3>
                            <div className="space-y-2">
                                {byStage[s].length === 0 ? (
                                    <div className="rounded border border-app border-dashed p-3 text-sm text-muted">No deals</div>
                                ) : (
                                    byStage[s].map((d) => (
                                        <div key={d._id} className="rounded border border-app p-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="font-medium">{d.title}</div>
                                                    <div className="text-xs text-muted">Value: {d.value}</div>
                                                </div>
                                                <div className="text-sm">
                                                    <button className="mr-3 text-blue-600" onClick={() => { setEditingId(d._id ?? null); setForm({ title: d.title, stage: d.stage, value: d.value, contactId: d.contactId }) }}>Edit</button>
                                                    <button className="text-red-600" onClick={() => remove(d._id)}>Delete</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}


