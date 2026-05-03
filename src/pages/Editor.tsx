import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PDFDownloadLink } from '@react-pdf/renderer'
import { getResume, saveResume } from '../db'
import { ResumePDF } from '../pdf/ResumePDF'
import type { Resume, WorkExperience, Education, Project } from '../types'

type Tab = 'personal' | 'summary' | 'skills' | 'experience' | 'education' | 'projects'
type SaveStatus = 'saved' | 'saving' | 'unsaved'

// Reusable class strings
const inp = 'w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
const ta  = `${inp} resize-y`
const lbl = 'block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5'
const btnSm = (variant: 'primary' | 'secondary' | 'danger') => ({
  primary:   'inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors',
  secondary: 'inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors',
  danger:    'inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded-lg border border-red-200 hover:bg-red-100 transition-colors',
}[variant])

export function Editor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [resume, setResume] = useState<Resume | null>(null)
  const [loading, setLoading] = useState(true)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')
  const [activeTab, setActiveTab] = useState<Tab>('personal')
  const [skillInput, setSkillInput] = useState('')
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const isFirstLoad = useRef(true)

  useEffect(() => {
    if (!id) return
    getResume(id).then(r => {
      if (!r) { navigate('/'); return }
      isFirstLoad.current = true
      setResume(r)
      setLoading(false)
    })
  }, [id, navigate])

  // Debounced auto-save — skips the initial data load
  useEffect(() => {
    if (!resume) return
    if (isFirstLoad.current) { isFirstLoad.current = false; return }
    setSaveStatus('unsaved')
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      setSaveStatus('saving')
      try { await saveResume(resume); setSaveStatus('saved') }
      catch { setSaveStatus('unsaved') }
    }, 800)
    return () => clearTimeout(saveTimer.current)
  }, [resume])

  // ── Helpers ──────────────────────────────────────────────────────────────

  const set = (patch: Partial<Resume>) =>
    setResume(r => r ? { ...r, ...patch } : r)

  const setPersonal = (field: keyof Resume['personal'], val: string) =>
    setResume(r => r ? { ...r, personal: { ...r.personal, [field]: val } } : r)

  function addSkill(skill: string) {
    const v = skill.trim()
    if (!v || resume?.skills.includes(v)) return
    set({ skills: [...(resume?.skills ?? []), v] })
    setSkillInput('')
  }

  function addExp() {
    const entry: WorkExperience = { id: crypto.randomUUID(), company: '', title: '', location: '', startDate: '', endDate: '', current: false, bullets: [''] }
    set({ experience: [...(resume?.experience ?? []), entry] })
  }
  function updateExp(eid: string, field: keyof WorkExperience, val: unknown) {
    setResume(r => r ? { ...r, experience: r.experience.map(e => e.id === eid ? { ...e, [field]: val } : e) } : r)
  }
  function removeExp(eid: string) {
    setResume(r => r ? { ...r, experience: r.experience.filter(e => e.id !== eid) } : r)
  }
  function updateBullet(eid: string, i: number, val: string) {
    setResume(r => r ? { ...r, experience: r.experience.map(e => e.id === eid ? { ...e, bullets: e.bullets.map((b, j) => j === i ? val : b) } : e) } : r)
  }
  function addBullet(eid: string) {
    setResume(r => r ? { ...r, experience: r.experience.map(e => e.id === eid ? { ...e, bullets: [...e.bullets, ''] } : e) } : r)
  }
  function removeBullet(eid: string, i: number) {
    setResume(r => r ? { ...r, experience: r.experience.map(e => e.id === eid ? { ...e, bullets: e.bullets.filter((_, j) => j !== i) } : e) } : r)
  }

  function addEdu() {
    const entry: Education = { id: crypto.randomUUID(), school: '', degree: '', field: '', location: '', startDate: '', endDate: '', gpa: '' }
    set({ education: [...(resume?.education ?? []), entry] })
  }
  function updateEdu(eid: string, field: keyof Education, val: string) {
    setResume(r => r ? { ...r, education: r.education.map(e => e.id === eid ? { ...e, [field]: val } : e) } : r)
  }
  function removeEdu(eid: string) {
    setResume(r => r ? { ...r, education: r.education.filter(e => e.id !== eid) } : r)
  }

  function addProject() {
    const entry: Project = { id: crypto.randomUUID(), name: '', description: '', technologies: '', url: '' }
    set({ projects: [...(resume?.projects ?? []), entry] })
  }
  function updateProject(pid: string, field: keyof Project, val: string) {
    setResume(r => r ? { ...r, projects: r.projects.map(p => p.id === pid ? { ...p, [field]: val } : p) } : r)
  }
  function removeProject(pid: string) {
    setResume(r => r ? { ...r, projects: r.projects.filter(p => p.id !== pid) } : r)
  }

  // ── Render ───────────────────────────────────────────────────────────────

  if (loading) return <div className="flex items-center justify-center h-screen text-slate-500 text-sm">Loading...</div>
  if (!resume) return null

  const tabs: { id: Tab; label: string }[] = [
    { id: 'personal', label: 'Personal' },
    { id: 'summary', label: 'Summary' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'projects', label: 'Projects' },
  ]

  const statusCls = {
    saved:   'bg-green-100 text-green-700',
    saving:  'bg-yellow-100 text-yellow-700',
    unsaved: 'bg-red-100 text-red-600',
  }[saveStatus]
  const statusLabel = { saved: 'Saved', saving: 'Saving…', unsaved: 'Unsaved' }[saveStatus]

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">

      {/* ── Top bar ── */}
      <div className="sticky top-0 z-50 bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-4 shadow-sm">
        <Link to="/" className="text-sm text-slate-500 hover:text-slate-800 transition-colors whitespace-nowrap">
          ← Back
        </Link>
        <div className="flex-1 flex items-center gap-3 min-w-0">
          <input
            value={resume.name}
            onChange={e => set({ name: e.target.value })}
            className="bg-transparent border border-transparent text-base font-semibold text-slate-900 px-2 py-1 rounded-lg hover:bg-slate-100 focus:bg-slate-100 focus:outline-none focus:border-blue-500 transition-colors min-w-0 w-full max-w-xs"
            placeholder="Resume name…"
          />
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${statusCls}`}>
            {statusLabel}
          </span>
        </div>
        <PDFDownloadLink
          document={<ResumePDF resume={resume} />}
          fileName={`${resume.personal.fullName || 'resume'}.pdf`}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors no-underline whitespace-nowrap"
        >
          {({ loading: pl }) => pl ? 'Preparing…' : '↓ Download PDF'}
        </PDFDownloadLink>
      </div>

      {/* ── Tab nav ── */}
      <div className="bg-white border-b border-slate-200 px-6 flex tab-scroll overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="max-w-3xl mx-auto w-full px-6 py-8 flex flex-col gap-6">

        {/* Personal */}
        {activeTab === 'personal' && (
          <>
            <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {([ ['fullName', 'Full Name', 'Jane Smith', 'text'],
                  ['email', 'Email', 'jane@example.com', 'email'],
                  ['phone', 'Phone', '+1 (555) 123-4567', 'text'],
                  ['location', 'Location', 'San Francisco, CA', 'text'],
                  ['linkedin', 'LinkedIn URL', 'linkedin.com/in/janesmith', 'text'],
                  ['website', 'Website / Portfolio', 'janesmith.dev', 'text'],
              ] as const).map(([field, label, placeholder, type]) => (
                <div key={field}>
                  <label className={lbl}>{label}</label>
                  <input
                    type={type}
                    className={inp}
                    value={resume.personal[field]}
                    onChange={e => setPersonal(field, e.target.value)}
                    placeholder={placeholder}
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {/* Summary */}
        {activeTab === 'summary' && (
          <>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Professional Summary</h2>
              <p className="text-sm text-slate-500 mt-1">A brief, impactful overview tailored to the role.</p>
            </div>
            <textarea
              rows={7}
              className={ta}
              value={resume.summary}
              onChange={e => set({ summary: e.target.value })}
              placeholder="Experienced software engineer with 5+ years building scalable web applications…"
            />
          </>
        )}

        {/* Skills */}
        {activeTab === 'skills' && (
          <>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Skills</h2>
              <p className="text-sm text-slate-500 mt-1">Add skills relevant to the job description. Press Enter or comma to add.</p>
            </div>
            <div className="flex gap-2">
              <input
                className={`${inp} flex-1`}
                placeholder="Type a skill…"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(skillInput) }
                }}
              />
              <button onClick={() => addSkill(skillInput)} className={btnSm('primary')}>Add</button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-10">
              {resume.skills.length === 0
                ? <p className="text-sm text-slate-400 italic">No skills added yet.</p>
                : resume.skills.map(skill => (
                    <span key={skill} className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-3 py-1 text-xs font-medium">
                      {skill}
                      <button
                        onClick={() => set({ skills: resume.skills.filter(s => s !== skill) })}
                        className="text-blue-300 hover:text-red-500 transition-colors text-base leading-none"
                      >×</button>
                    </span>
                  ))
              }
            </div>
          </>
        )}

        {/* Experience */}
        {activeTab === 'experience' && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Professional Experience</h2>
              <button onClick={addExp} className={btnSm('primary')}>+ Add Position</button>
            </div>
            {resume.experience.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-12 border border-dashed border-slate-300 rounded-xl text-slate-500">
                <p className="text-sm">No experience added yet.</p>
                <button onClick={addExp} className={btnSm('primary')}>Add Your First Position</button>
              </div>
            )}
            {resume.experience.map((exp, idx) => (
              <div key={exp.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">#{idx + 1}</span>
                  <button onClick={() => removeExp(exp.id)} className={btnSm('danger')}>Remove</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className={lbl}>Job Title</label><input className={inp} value={exp.title} onChange={e => updateExp(exp.id, 'title', e.target.value)} placeholder="Software Engineer" /></div>
                  <div><label className={lbl}>Company</label><input className={inp} value={exp.company} onChange={e => updateExp(exp.id, 'company', e.target.value)} placeholder="Acme Corp" /></div>
                  <div><label className={lbl}>Location</label><input className={inp} value={exp.location} onChange={e => updateExp(exp.id, 'location', e.target.value)} placeholder="San Francisco, CA" /></div>
                  <div><label className={lbl}>Start Date</label><input className={inp} value={exp.startDate} onChange={e => updateExp(exp.id, 'startDate', e.target.value)} placeholder="Jan 2020" /></div>
                  <div>
                    <label className={lbl}>End Date</label>
                    <input className={inp} value={exp.endDate} onChange={e => updateExp(exp.id, 'endDate', e.target.value)} placeholder="Dec 2022" disabled={exp.current} />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600">
                      <input type="checkbox" checked={exp.current} onChange={e => updateExp(exp.id, 'current', e.target.checked)} className="w-4 h-4 accent-blue-600" />
                      Current position
                    </label>
                  </div>
                </div>
                {/* Bullets */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label className={lbl}>Accomplishments & Responsibilities</label>
                    <button onClick={() => addBullet(exp.id)} className={btnSm('secondary')}>+ Bullet</button>
                  </div>
                  {exp.bullets.map((bullet, bi) => (
                    <div key={bi} className="flex items-center gap-0">
                      <span className="flex items-center justify-center w-9 h-9 bg-slate-50 border border-slate-200 border-r-0 rounded-l-lg text-slate-400 text-base shrink-0">•</span>
                      <input
                        className="flex-1 px-3 py-2 text-sm border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={bullet}
                        onChange={e => updateBullet(exp.id, bi, e.target.value)}
                        placeholder="Describe an accomplishment or responsibility…"
                      />
                      <button
                        onClick={() => removeBullet(exp.id, bi)}
                        className="flex items-center justify-center w-9 h-9 bg-slate-50 border border-slate-200 border-l-0 rounded-r-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors text-lg shrink-0"
                      >×</button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {/* Education */}
        {activeTab === 'education' && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Education</h2>
              <button onClick={addEdu} className={btnSm('primary')}>+ Add Education</button>
            </div>
            {resume.education.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-12 border border-dashed border-slate-300 rounded-xl text-slate-500">
                <p className="text-sm">No education added yet.</p>
                <button onClick={addEdu} className={btnSm('primary')}>Add Education</button>
              </div>
            )}
            {resume.education.map((edu, idx) => (
              <div key={edu.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">#{idx + 1}</span>
                  <button onClick={() => removeEdu(edu.id)} className={btnSm('danger')}>Remove</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2"><label className={lbl}>School</label><input className={inp} value={edu.school} onChange={e => updateEdu(edu.id, 'school', e.target.value)} placeholder="University of California, Berkeley" /></div>
                  <div><label className={lbl}>Degree</label><input className={inp} value={edu.degree} onChange={e => updateEdu(edu.id, 'degree', e.target.value)} placeholder="B.S." /></div>
                  <div><label className={lbl}>Field of Study</label><input className={inp} value={edu.field} onChange={e => updateEdu(edu.id, 'field', e.target.value)} placeholder="Computer Science" /></div>
                  <div><label className={lbl}>Location</label><input className={inp} value={edu.location} onChange={e => updateEdu(edu.id, 'location', e.target.value)} placeholder="Berkeley, CA" /></div>
                  <div><label className={lbl}>Start Year</label><input className={inp} value={edu.startDate} onChange={e => updateEdu(edu.id, 'startDate', e.target.value)} placeholder="2016" /></div>
                  <div><label className={lbl}>End Year</label><input className={inp} value={edu.endDate} onChange={e => updateEdu(edu.id, 'endDate', e.target.value)} placeholder="2020" /></div>
                  <div><label className={lbl}>GPA (optional)</label><input className={inp} value={edu.gpa} onChange={e => updateEdu(edu.id, 'gpa', e.target.value)} placeholder="3.8" /></div>
                </div>
              </div>
            ))}
          </>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Projects</h2>
              <button onClick={addProject} className={btnSm('primary')}>+ Add Project</button>
            </div>
            {resume.projects.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-12 border border-dashed border-slate-300 rounded-xl text-slate-500">
                <p className="text-sm">No projects added yet.</p>
                <button onClick={addProject} className={btnSm('primary')}>Add a Project</button>
              </div>
            )}
            {resume.projects.map((proj, idx) => (
              <div key={proj.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">#{idx + 1}</span>
                  <button onClick={() => removeProject(proj.id)} className={btnSm('danger')}>Remove</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className={lbl}>Project Name</label><input className={inp} value={proj.name} onChange={e => updateProject(proj.id, 'name', e.target.value)} placeholder="My Awesome Project" /></div>
                  <div><label className={lbl}>Technologies</label><input className={inp} value={proj.technologies} onChange={e => updateProject(proj.id, 'technologies', e.target.value)} placeholder="TypeScript, React, Bun" /></div>
                  <div className="sm:col-span-2"><label className={lbl}>URL (optional)</label><input className={inp} value={proj.url} onChange={e => updateProject(proj.id, 'url', e.target.value)} placeholder="github.com/username/project" /></div>
                  <div className="sm:col-span-2">
                    <label className={lbl}>Description</label>
                    <textarea rows={3} className={ta} value={proj.description} onChange={e => updateProject(proj.id, 'description', e.target.value)} placeholder="Brief description of the project and your contributions…" />
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

      </div>
    </div>
  )
}
