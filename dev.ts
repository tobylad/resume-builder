// Spawns both the Bun API server and Vite dev server concurrently
const api = Bun.spawn(['bun', 'server.ts'], { stdout: 'inherit', stderr: 'inherit' })
const ui = Bun.spawn(['bunx', '--bun', 'vite'], { stdout: 'inherit', stderr: 'inherit' })

console.log('\n  API  → http://localhost:3001')
console.log('  UI   → http://localhost:5173\n')

process.on('SIGINT', () => {
  api.kill()
  ui.kill()
  process.exit(0)
})

await Promise.all([api.exited, ui.exited])
