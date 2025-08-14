
import React from 'react'

export default function SummaryList({ summaries, onGenerate }){
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <h2 className="font-semibold mb-3">3) Suggested test summaries</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {summaries.map(s => (
          <div key={s.id} className="rounded-xl border p-3">
            <div className="text-sm font-medium">{s.title}</div>
            <div className="text-xs text-slate-600">{s.description}</div>
            <div className="text-[11px] text-slate-500 mt-1">Framework: {s.framework}</div>
            {s.hints?.length ? <ul className="list-disc ml-5 mt-1 text-xs">
              {s.hints.map(h => <li key={h}>{h}</li>)}
            </ul> : null}
            <button onClick={()=>onGenerate(s)} className="mt-2 rounded-xl px-3 py-1.5 bg-indigo-600 text-white text-xs shadow">
              Generate code
            </button>
          </div>
        ))}
        {summaries.length===0 && <div className="text-xs text-slate-500">No summaries yet. Select files and click "Generate summaries".</div>}
      </div>
    </div>
  )
}
