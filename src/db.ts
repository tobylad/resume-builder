import type { Resume } from './types'

const API = '/api'

export async function getAllResumes(): Promise<Resume[]> {
  const res = await fetch(`${API}/resumes`)
  if (!res.ok) throw new Error('Failed to fetch resumes')
  return res.json()
}

export async function getResume(id: string): Promise<Resume | null> {
  const res = await fetch(`${API}/resumes/${id}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to fetch resume')
  return res.json()
}

export async function createResume(name: string): Promise<Resume> {
  const res = await fetch(`${API}/resumes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error('Failed to create resume')
  return res.json()
}

export async function saveResume(resume: Resume): Promise<Resume> {
  const res = await fetch(`${API}/resumes/${resume.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resume),
  })
  if (!res.ok) throw new Error('Failed to save resume')
  return res.json()
}

export async function deleteResume(id: string): Promise<void> {
  const res = await fetch(`${API}/resumes/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete resume')
}

export async function duplicateResume(id: string, name: string): Promise<Resume> {
  const res = await fetch(`${API}/resumes/${id}/duplicate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error('Failed to duplicate resume')
  return res.json()
}
