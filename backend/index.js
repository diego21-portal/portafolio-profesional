import express from 'express'
import { portfolioProjects } from './projects.js'

const app = express()
const port = Number(process.env.PORT ?? 3001)

const projects = [ ...portfolioProjects,]

app.get('/api/projects', (_request, response) => {
  response.json(projects)
})

app.get('/api/projects/:id', (request, response) => {
  const project = projects.find((item) => item.id === request.params.id)

  if (!project) {
    return response.status(404).json({ message: "No existe ese proyecto." })
  }

  response.json(project)
})

app.listen(port, () => console.log(`API respondiendo en http://localhost:${port}`))
