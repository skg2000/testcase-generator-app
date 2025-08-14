
import React from 'react'

export default function CodePanel({ code, onCreatePR, prUrl }){
  const copy = async () => {
    await navigator.clipboard.writeText(code || '')
    alert('Copied!')
  }
  const download = () => {
    const blob = new Blob([code || ''], { type: 'text/plain;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'generated.test.txt'
    link.click()
  }
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <h2 className="font-semibold mb-3">4) Generated test code</h2>
      <pre className="bg-slate-950 text-slate-100 p-4 rounded-xl overflow-auto text-xs min-h-[200px]">
        <code>{code || '// Generate a test to see it here.'}</code>
      </pre>
      <div className="flex gap-2 mt-2">
        <button onClick={copy} disabled={!code} className="rounded-xl px-3 py-1.5 bg-slate-900 text-white text-xs disabled:opacity-40">Copy</button>
        <button onClick={download} disabled={!code} className="rounded-xl px-3 py-1.5 bg-slate-200 text-xs disabled:opacity-40">Download</button>
        <button onClick={onCreatePR} disabled={!code} className="ml-auto rounded-xl px-3 py-1.5 bg-emerald-600 text-white text-xs disabled:opacity-40">Create PR (bonus)</button>
      </div>
      {prUrl ? <div className="mt-2 text-xs">PR created: <a className="text-indigo-600 underline" href={prUrl} target="_blank" rel="noreferrer">{prUrl}</a></div> : null}
    </div>
  )
}
