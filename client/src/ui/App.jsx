
import React, { useState } from 'react'
import axios from 'axios'
import RepoPicker from './RepoPicker.jsx'
import FileList from './FileList.jsx'
import SummaryList from './SummaryList.jsx'
import CodePanel from './CodePanel.jsx'

export default function App(){
  const [repo, setRepo] = useState({ owner: '', name: '', branch: 'main', token: '' })
  const [files, setFiles] = useState([])
  const [selected, setSelected] = useState([])
  const [summaries, setSummaries] = useState([])
  const [generatedCode, setGeneratedCode] = useState('')
  const [prUrl, setPrUrl] = useState('')

  const loadFiles = async () => {
    const { owner, name: repoName, branch, token } = repo
    if(!owner || !repoName) return
    const res = await axios.get(`/api/repos/${owner}/${repoName}/tree`, { params: { branch, token } })
    setFiles(res.data.files)
  }

  const generateSummaries = async () => {
    const { owner, name: repoName, branch, token } = repo
    const resContents = await axios.post(`/api/repos/file-contents`, {
      owner, repo: repoName, branch, paths: selected, token
    })
    const res = await axios.post('/api/generate-summaries', { files: resContents.data.files, framework: 'auto' })
    setSummaries(res.data.summaries)
  }

  const generateTest = async (summary) => {
    const res = await axios.post('/api/generate-test', { summary, framework: 'auto' })
    setGeneratedCode(res.data.code)
    setPrUrl('')
  }

  const createPR = async () => {
    const { owner, name: repoName, branch, token } = repo
    const testPath = `__tests__/generated/${Date.now()}.test.${guessExtFromFramework(summaries[0]?.framework || 'jest')}`
    const res = await axios.post('/api/create-pr', {
      owner, repo: repoName, baseBranch: branch, files: [{ path: testPath, content: generatedCode }],
      title: 'Add generated tests', body: 'Automated test generation.', token
    })
    setPrUrl(res.data.url)
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="text-xl font-semibold">🧪 Test Case Generator</div>
          <div className="ml-auto text-sm text-slate-500">Frontend: React · Backend: Node</div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-3 gap-6">
        <section className="md:col-span-1 space-y-4">
          <RepoPicker value={repo} onChange={setRepo} onLoadFiles={loadFiles} />
          <FileList files={files} selected={selected} setSelected={setSelected} />
          <button onClick={generateSummaries} disabled={!selected.length}
            className="w-full rounded-2xl px-4 py-2 bg-indigo-600 text-white disabled:opacity-40 shadow">
            Generate summaries
          </button>
        </section>
        <section className="md:col-span-2 space-y-4">
          <SummaryList summaries={summaries} onGenerate={generateTest} />
          <CodePanel code={generatedCode} onCreatePR={createPR} prUrl={prUrl} />
        </section>
      </main>
      <footer className="py-8 text-center text-xs text-slate-500">© {new Date().getFullYear()} TCG Demo</footer>
    </div>
  )
}

function guessExtFromFramework(fw){
  if(fw === 'pytest') return 'py'
  if(fw === 'junit') return 'java'
  return 'js'
}
