import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getAllResumes, createResume, deleteResume, duplicateResume } from '../db'
import type { Resume } from '../types'

export function Home() {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const navigate = useNavigate()

  useEffect(() => { getAllResumes().then(setResumes) }, [])

  async function handleCreate() {
    if (!newName.trim()) return
    const resume = await createResume(newName.trim())
    navigate(`/edit/${resume.id}`)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this resume? This cannot be undone.')) return
    await deleteResume(id)
    setResumes(prev => prev.filter(r => r.id !== id))
  }

  async function handleDuplicate(id: string, name: string) {
    const copy = await duplicateResume(id, `${name} (copy)`)
    setResumes(prev => [...prev, copy])
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Resume Builder</h1>
        <button
          onClick={() => { setNewName(''); setShowCreate(true) }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Resume
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="bg-white rounded-xl p-7 w-full max-w-sm shadow-xl flex flex-col gap-4"
            onClick={e => e.stopPropagation()}
          >
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Name this resume</h2>
              <p className="text-sm text-slate-500 mt-1">e.g. "Google SWE 2025" or "General Application"</p>
            </div>
            <input
              autoFocus
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Resume name..."
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resume list */}
      {resumes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-24 text-slate-500">
          <div className="text-5xl select-none">📄</div>
          <h2 className="text-lg font-semibold text-slate-700">No resumes yet</h2>
          <p className="text-sm">Create your first resume to get started</p>
          <button
            onClick={() => { setNewName(''); setShowCreate(true) }}
            className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map(resume => (
            <div
              key={resume.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4"
            >
              <div>
                <h3 className="font-semibold text-slate-900 truncate">{resume.name}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Updated {new Date(resume.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Link
                  to={`/edit/${resume.id}`}
                  className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors no-underline"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDuplicate(resume.id, resume.name)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors"
                >
                  Duplicate
                </button>
                <button
                  onClick={() => handleDelete(resume.id)}
                  className="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
