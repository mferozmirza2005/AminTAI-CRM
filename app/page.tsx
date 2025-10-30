'use client'

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-app p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-black text-app">AminTAI | CRM</h1>
        </div>
        <DashboardSummary />
      </div>
    </div>
  );
}

function DashboardSummary() {
  const [data, setData] = React.useState<any>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      .then(r => r.json())
      .then(j => setData(j?.result))
      .catch(() => setError('Failed to load dashboard'))
  }, [])

  if (error) return <div className="rounded bg-surface p-4 shadow">{error}</div>
  if (!data) return <div className="rounded bg-surface p-4 shadow">Loading...</div>

  const t = data.totals || { contacts: 0, deals: 0, tasksOpen: 0, tasksDone: 0 }
  const p: Array<{ _id: string; total: number; count: number }> = data.pipeline || []

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Contacts" value={t.contacts} />
        <StatCard label="Deals" value={t.deals} />
        <StatCard label="Open Tasks" value={t.tasksOpen} />
        <StatCard label="Completed Tasks" value={t.tasksDone} />
      </div>
      <div className="rounded-lg bg-surface p-4 shadow">
        <h2 className="mb-3 font-semibold">Pipeline</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          {p.length === 0 ? (
            <div className="text-sm text-muted">No pipeline data</div>
          ) : p.map((row) => (
            <div key={row._id} className="rounded border border-app p-3">
              <div className="font-medium">{row._id}</div>
              <div className="text-xs text-muted">Deals: {row.count}</div>
              <div className="text-xs text-muted">Value: {row.total}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-surface p-4 shadow">
      <div className="text-sm text-muted">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  )
}
