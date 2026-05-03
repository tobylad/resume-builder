import type { Resume } from './src/types'

const DB_PATH = './db.json'

async function readDB(): Promise<Resume[]> {
  try {
    const file = Bun.file(DB_PATH)
    if (!(await file.exists())) return []
    return await file.json()
  } catch {
    return []
  }
}

async function writeDB(data: Resume[]): Promise<void> {
  await Bun.write(DB_PATH, JSON.stringify(data, null, 2))
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  })
}

Bun.serve({
  port: 3001,
  async fetch(req) {
    const url = new URL(req.url)
    const path = url.pathname
    const method = req.method

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS })
    }

    // GET /api/resumes
    if (method === 'GET' && path === '/api/resumes') {
      return json(await readDB())
    }

    // POST /api/resumes
    if (method === 'POST' && path === '/api/resumes') {
      const { name } = (await req.json()) as { name: string }
      const resume: Resume = {
        id: crypto.randomUUID(),
        name,
        updatedAt: new Date().toISOString(),
        personal: { fullName: '', email: '', phone: '', location: '', linkedin: '', website: '' },
        summary: '',
        skills: [],
        experience: [],
        education: [],
        projects: [],
      }
      const all = await readDB()
      all.push(resume)
      await writeDB(all)
      return json(resume, 201)
    }

    // POST /api/resumes/:id/duplicate
    const dupMatch = path.match(/^\/api\/resumes\/([^/]+)\/duplicate$/)
    if (dupMatch && method === 'POST') {
      const [, id] = dupMatch
      const { name } = (await req.json()) as { name: string }
      const all = await readDB()
      const original = all.find(r => r.id === id)
      if (!original) return json({ error: 'Not found' }, 404)
      const copy: Resume = {
        ...JSON.parse(JSON.stringify(original)),
        id: crypto.randomUUID(),
        name,
        updatedAt: new Date().toISOString(),
      }
      all.push(copy)
      await writeDB(all)
      return json(copy, 201)
    }

    // /api/resumes/:id
    const idMatch = path.match(/^\/api\/resumes\/([^/]+)$/)
    if (idMatch) {
      const [, id] = idMatch
      const all = await readDB()

      if (method === 'GET') {
        const resume = all.find(r => r.id === id)
        return resume ? json(resume) : json({ error: 'Not found' }, 404)
      }

      if (method === 'PUT') {
        const body = (await req.json()) as Resume
        const idx = all.findIndex(r => r.id === id)
        if (idx < 0) return json({ error: 'Not found' }, 404)
        all[idx] = { ...body, id, updatedAt: new Date().toISOString() }
        await writeDB(all)
        return json(all[idx])
      }

      if (method === 'DELETE') {
        const filtered = all.filter(r => r.id !== id)
        if (filtered.length === all.length) return json({ error: 'Not found' }, 404)
        await writeDB(filtered)
        return json({ success: true })
      }
    }

    return json({ error: 'Not found' }, 404)
  },
})

console.log('API server running at http://localhost:3001')
