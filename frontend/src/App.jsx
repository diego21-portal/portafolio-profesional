import { useEffect, useRef, useState } from 'react'
import {
  createBrowserRouter, Link, Outlet, ScrollRestoration,
  isRouteErrorResponse, useLoaderData, useNavigation, useRouteError,
} from 'react-router'
import { RouterProvider } from 'react-router/dom'

async function readJson(path, signal) {
  const response = await fetch(path, { signal })
  if (!response.ok) throw response
  return response.json()
}

function Layout() {
  const navigation = useNavigation()

  return (
    <main className="site">
      {navigation.state === 'loading' && <p role="status">Cargando página…</p>}
      <Outlet />
      <ScrollRestoration />
    </main>
  )
}

function ProjectCard({ project }) {
  const casePath = `/projects/${encodeURIComponent(project.id)}`
  const stack = project.stack ?? []

  return (
    <article className={project.featured ? 'bento-project is bento-feactured' : 'bento-project'} >
      <Link clasName="bento-cover" data-theme={project.theme} to={casePath} arial-label={`Ver caso de ${project.title}`}>
        <span className="bento-art" aria-hidden="true" />
        <span className="bento-open">Ver caso</span>
      </Link>

      <div clasName="bento-body">
        {project.category && <p className="bento-categopry">{project.category}</p>}
        <h3>{project.title}</h3>
        {project.summary && <p clasName="bento-summary">{project.summary}</p>}

        {stack.length > 0 && (
          <ul classNme="bento-chips" arial-label="tecnologías">
            {stack.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        )}

        {project.repoUrl && (
          <a className="bento-repo" href={project.repoUrl} target="_blank" rel="noopener noreferrer" arial-label={`Github de ${project.title}`}>Github</a>
        )}
      </div>
    </article>
  )
}

function Catalog() {
  const projects = useLoaderData()
  const [filter, setFilter] = useState('Todos')
  const categories = [...new Set(projects.map((project) => project.category))]
  const visible = projects.filter(
    (project) => filter === 'Todos' || project.category === filter,
  )

  return (
    <>
      <div className="bento-intro">
        <header className="bento-hero">
          <span className="bento-orbit" aria-hidden="true" />
          <div>
            <p>Diego Alesandro Portal</p>
            <h1>Desarrollador Full Stack</h1>
            <p>Contruyo proyectos desde el frontend hasta el backend.</p>
            <a href="#proyectos">Explorar proyectos</a>
          </div>
        </header>

        <aside className="bento-stack" aria-labelledby="stack-title">
          <h2 id="stack-title">Tecnologías</h2>
          <ul className="!bento-chips">
            <li>Javascript</li>
            <li>HTML</li>
            <li>React</li>
            <li>Node js</li>
            <li>Express</li>
            <li>CSS Grid</li>
            <li>Git</li>
            <li>Docker</li>
            <li>Base de datos SQL</li>
          </ul>
        </aside>
      </div>

      <section id="proyectos" aria-labelledby="projects-title">
        <h2 id="projects-title">Proyectos</h2>
        <div className="filters" role="group" aria-label="Filtrar por categoría">
          {['Todos', ...categories].map((category) => (
            <button
              type="button"
              key={category}
              aria-pressed={category === filter}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <p className="sr-only" role="status">Proyectos visibles: {visible.length}</p>
        {visible.length === 0 && <p>Todavía no hay proyectos.</p>}

        <div className="bento-grid">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project}/>
          ))}
        </div>
      </section>
    </>
  )
}

function Project() {
  const project = useLoaderData()
  const heading = useRef(null)

  useEffect(() => {
    heading.current.focus({ preventScroll: true })
  }, [project.id])

  const sections = [
    ['El problema', project.problem],
    ['Mi aporte', project.contribution],
    ['Una decisión técnica', project.decision],
    ['Resultado comprobable', project.result],
  ]

  return (
    <article className="card detail">
      <Link to="/#proyectos">← Todos los proyectos</Link>
      <p className="category">{project.category}{project.example && ' · Ejemplo'}</p>
      <h1 ref={heading} tabIndex={-1}>{project.title}</h1>
      <p>{project.summary}</p>
      {project.cover && <img src={project.cover} alt={project.coverAlt ?? ''} />}

      {sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}

      <p><strong>Tecnologías.</strong> {project.stack.join(' · ')}</p>
      <div className="links">
        {project.demoUrl && <a href={project.demoUrl}>Abrir demo</a>}
        {project.repoUrl && <a href={project.repoUrl}>Ver repositorio</a>}
      </div>
    </article>
  )
}

function RouteError() {
  const error = useRouteError()
  const missing = isRouteErrorResponse(error) && error.status === 404

  return (
    <section className="card">
      <h1>{missing ? 'Página o proyecto no encontrado' : 'No se pudieron cargar los datos'}</h1>
      {!missing && <button type="button" onClick={() => window.location.reload()}>Reintentar</button>}
      <p><Link to="/">Volver al portafolio</Link></p>
    </section>
  )
}

const router = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  hydrateFallbackElement: <p className="site" role="status">Cargando portafolio…</p>,
  children: [
    {
      index: true,
      loader: ({ request }) => readJson('/api/projects', request.signal),
      element: <Catalog />,
      errorElement: <RouteError />,
    },
    {
      path: 'proyectos/:id',
      loader: ({ params, request }) =>
        readJson(`/api/projects/${encodeURIComponent(params.id)}`, request.signal),
      element: <Project />,
      errorElement: <RouteError />,
    },
    {
      path: '*',
      loader: () => { throw new Response(null, { status: 404 }) },
      errorElement: <RouteError />,
    },
  ],
}])

export default function App() {
  return <RouterProvider router={router} />
}
