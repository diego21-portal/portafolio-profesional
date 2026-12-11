import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import app from '../app.js'
import { portfolioProjects } from '../projects.js'

let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (!server?.listening) return

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error)
      else resolve()
    })
  })
})

test('GET /api/projects devuelve el catálogo en JSON', async () => {
  const response = await fetch(`${baseUrl}/api/projects`)
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /^application\/json\b/)
  assert.deepEqual(await response.json(), portfolioProjects)
})

test('el catálogo tiene IDs únicos, datos de presentación y enlaces válidos', () => {
  assert.ok(portfolioProjects.length > 0, 'El catálogo debe tener proyectos')

  const ids = portfolioProjects.map((project) => project.id)
  assert.equal(new Set(ids).size, ids.length, 'Hay IDs repetidos')

  for (const project of portfolioProjects) {
    const { id, stack, repoUrl, demoUrl } = project
    assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)

    for (const field of ['title', 'category', 'summary', 'problem', 'contribution', 'decision', 'result']) {
      const value = project[field]
      assert.ok(typeof value === 'string' && value.trim(), `${id}: falta ${field}`)
    }

    assert.ok(Array.isArray(stack) && stack.length > 0, `${id}: falta stack`)
    assert.ok(stack.every((tool) => typeof tool === 'string' && tool.trim()), `${id}: stack inválido`)

    const repo = new URL(repoUrl)
    assert.equal(repo.origin, 'https://github.com', `${id}: el repositorio debe ser de GitHub`)
    assert.equal(repo.pathname.split('/').filter(Boolean).length, 2, `${id}: falta usuario o repositorio`)

    if (demoUrl) {
      assert.equal(new URL(demoUrl).protocol, 'https:', `${id}: usa HTTPS para la demo`)
    }
  }
})

test('GET /api/projects/:id devuelve la ficha de cada proyecto', async () => {
  for (const project of portfolioProjects) {
    const response = await fetch(`${baseUrl}/api/projects/${encodeURIComponent(project.id)}`)
    assert.equal(response.status, 200, project.id)
    assert.deepEqual(await response.json(), project)
  }
})

test('un ID desconocido devuelve 404 en JSON', async () => {
  const response = await fetch(`${baseUrl}/api/projects/proyecto-inexistente`)
  assert.equal(response.status, 404)
  assert.match(response.headers.get('content-type'), /^application\/json\b/)
  assert.deepEqual(await response.json(), { message: 'No existe ese proyecto.' })
})

test('incluye AdoptMe y Pagila con casos de estudio y enlaces de verificación', () => {
  for (const id of ['adoptme', 'pagila']) {
    const project = portfolioProjects.find((item) => item.id === id)
    assert.ok(project, id)
    assert.ok(project.highlights.length >= 3, id)
    assert.equal(new URL(project.verificationUrl).origin, 'https://github.com')
    assert.equal(project.visualSteps.length, 3)
  }
})
