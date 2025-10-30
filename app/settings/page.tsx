'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Me = { _id: string; first_name: string; last_name: string; email: string; preferences?: any }

export default function SettingsPage() {
    const router = useRouter()
    const [me, setMe] = useState<Me | null>(null)
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [preferences, setPreferences] = useState<{ theme?: 'light' | 'dark'; notifications?: boolean }>({ theme: 'light', notifications: true })
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    async function load() {
        const token = localStorage.getItem('auth_token')
        if (!token) { router.push('/login'); return }
        const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
        if (!res.ok) { setError('Failed to load profile'); return }
        const data = await res.json()
        const u: Me = data?.result?.user
        setMe(u)
        setFirstName(u.first_name)
        setLastName(u.last_name)
        setEmail(u.email)
        try {
            const currentClientTheme = (localStorage.getItem('theme') || (document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light')) as 'light' | 'dark'
            setPreferences({ theme: (u.preferences?.theme as 'light' | 'dark') ?? currentClientTheme, notifications: u.preferences?.notifications ?? true })
        } catch {
            setPreferences({ theme: (u.preferences?.theme as 'light' | 'dark') ?? 'light', notifications: u.preferences?.notifications ?? true })
        }
    }

    useEffect(() => {
        try {
            const t = (localStorage.getItem('theme') || (document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light')) as 'light' | 'dark'
            setPreferences((prev) => ({ ...prev, theme: t }))
        } catch { }
        load()
    }, [])

    async function saveProfile() {
        setMessage(''); setError('')
        try {
            const res = await fetch('/api/me', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
                body: JSON.stringify({ first_name: firstName, last_name: lastName, email, preferences }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data?.message || 'Failed to save')
            setMessage('Profile updated')
        } catch (e: any) { setError(e.message || 'Failed to save') }
    }

    async function changePassword() {
        setMessage(''); setError('')
        try {
            const res = await fetch('/api/me/password', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` },
                body: JSON.stringify({ currentPassword, newPassword }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data?.message || 'Failed to update password')
            setMessage('Password updated')
            setCurrentPassword(''); setNewPassword('')
        } catch (e: any) { setError(e.message || 'Failed to update password') }
    }

    return (
        <div className="min-h-screen bg-app p-6">
            <div className="mx-auto max-w-3xl">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-app">Settings</h1>
                </div>

                {message && <div className="mb-3 rounded bg-green-50 p-3 text-green-700">{message}</div>}
                {error && <div className="mb-3 rounded bg-red-50 p-3 text-red-700">{error}</div>}

                <div className="rounded-lg bg-surface p-4 shadow">
                    <h2 className="mb-3 font-semibold">Profile</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" className="rounded border border-app bg-surface px-3 py-2" />
                        <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" className="rounded border border-app bg-surface px-3 py-2" />
                        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded border border-app bg-surface px-3 py-2 md:col-span-2" />
                    </div>
                    <div className="mt-3 flex gap-2">
                        <button onClick={saveProfile} className="rounded bg-black px-4 py-2 text-white">Save Profile</button>
                    </div>
                </div>

                <div className="mt-6 rounded-lg bg-surface p-4 shadow">
                    <h2 className="mb-3 font-semibold">Preferences</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <select value={preferences.theme} onChange={(e) => {
                            const val = e.target.value as any;
                            setPreferences({ ...preferences, theme: val });
                            try {
                                localStorage.setItem('theme', val);
                                const cls = document.documentElement.classList;
                                if (val === 'dark') { cls.add('theme-dark'); cls.remove('theme-light'); }
                                else { cls.add('theme-light'); cls.remove('theme-dark'); }
                                // persist for SSR
                                document.cookie = 'theme=' + val + '; path=/; max-age=31536000';
                            } catch { }
                        }} className="rounded border border-app bg-surface px-3 py-2">
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                        </select>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={!!preferences.notifications} onChange={(e) => setPreferences({ ...preferences, notifications: e.target.checked })} />
                            Email notifications
                        </label>
                    </div>
                </div>

                <div className="mt-6 rounded-lg bg-surface p-4 shadow">
                    <h2 className="mb-3 font-semibold">Change Password</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" className="rounded border border-app bg-surface px-3 py-2" />
                        <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 8 chars)" className="rounded border border-app bg-surface px-3 py-2" />
                    </div>
                    <div className="mt-3 flex gap-2">
                        <button onClick={changePassword} className="rounded bg-black px-4 py-2 text-white">Update Password</button>
                    </div>
                </div>
            </div>
        </div>
    )
}


