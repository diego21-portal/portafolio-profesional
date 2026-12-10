import express from 'express'
import { portfolioProjects as projects } from './projects.js'

const app = express()

app.get('/api/projects', (_request, response) => {
  response.json(projects)
})

app.get('/api/projects/:id', (request, response) => {
  const project = projects.find((item) => item.id === request.params.id)

  if (!project) {
    return response.status(404).json({ message: 'No existe ese proyecto.' })
  }

  response.json(project)
})

export default app
