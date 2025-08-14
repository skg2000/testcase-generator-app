
import React from 'react'

export default function RepoPicker({ value, onChange, onLoadFiles }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <h2 className="font-semibold mb-3">1) Connect GitHub repo</h2>
      <div className="grid grid-cols-2 gap-3">
        <input className="input" placeholder="Owner (e.g. vercel)" value={value.owner} onChange={e=>set('owner', e.target.value)} />
        <input className="input" placeholder="Repo (e.g. next.js)" value={value.name} onChange={e=>set('name', e.target.value)} />
        <input className="input" placeholder="Branch (default: main)" value={value.branch} onChange={e=>set('branch', e.target.value)} />
        <input className="input" placeholder="GitHub Token (repo scope)" value={value.token} onChange={e=>set('token', e.target.value)} />
      </div>
      <button onClick={onLoadFiles} className="mt-3 rounded-2xl px-4 py-2 bg-slate-900 text-white shadow">Load files</button>
      <p className="text-xs text-slate-500 mt-2">Token is used client-side only to call your local server.</p>
      <style>{`
        .input{ @apply rounded-xl border px-3 py-2 text-sm; }
      `}</style>
    </div>
  )
}
