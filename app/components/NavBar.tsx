'use client'

import { usePathname, useRouter } from 'next/navigation'

const links = [
    { href: '/', label: 'Dashboard', match: /^\/$/ },
    { href: '/contacts', label: 'Contacts', match: /^\/contacts/ },
    { href: '/deals', label: 'Deals', match: /^\/deals/ },
    { href: '/tasks', label: 'Tasks', match: /^\/tasks/ },
    { href: '/settings', label: 'Settings', match: /^\/settings/ },
]

export default function NavBar() {
    const pathname = usePathname() || '/'
    const router = useRouter()

    async function logout() {
        try { await fetch('/api/logout', { method: 'POST' }) } catch { }
        localStorage.removeItem('auth_token')
        router.push('/login')
    }

    return (
        <div className="sticky top-0 z-50 border-b border-app bg-surface/80 backdrop-blur supports-[backdrop-filter]:bg-surface/60">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                <div className="text-app font-bold">AminTAI CRM</div>
                <div className="flex items-center gap-1">
                    {links.map((l) => {
                        const active = l.match.test(pathname)
                        return (
                            <a
                                key={l.href}
                                href={l.href}
                                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${active ? 'bg-app/10 border border-app' : 'hover:bg-app/5'} `}
                            >{l.label}</a>
                        )
                    })}
                    <button onClick={logout} className="ml-2 rounded-md border border-app px-3 py-1.5 text-sm">Logout</button>
                </div>
            </nav>
        </div>
    )
}


