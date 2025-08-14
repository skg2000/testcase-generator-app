
import React from 'react'

export default function FileList({ files, selected, setSelected }){
  const toggle = (p) => {
    setSelected(selected.includes(p) ? selected.filter(x=>x!==p) : [...selected, p])
  }
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <h2 className="font-semibold mb-3">2) Select files</h2>
      <div className="max-h-80 overflow-auto space-y-1">
        {files.map(f => (
          <label key={f.path} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={selected.includes(f.path)} onChange={()=>toggle(f.path)} />
            <span className="truncate">{f.path}</span>
          </label>
        ))}
        {files.length===0 && <div className="text-xs text-slate-500">No files loaded yet.</div>}
      </div>
    </div>
  )
}
