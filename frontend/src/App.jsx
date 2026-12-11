import { useEffect, useRef, useState } from 'react'
import {
  createBrowserRouter, Link, Outlet, ScrollRestoration,
  isRouteErrorResponse, useLoaderData, useNavigation, useRouteError,
} from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { profile } from './profile.js'

async function readJson(path, signal) {
  const response = await fetch(path, { signal })
  if (!response.ok) throw response
  return response.json()
}

function Contact() {
  return (
    <section className="card profile-contact" id="contacto" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">Contacto</h2>
        <p>Si tenés una oportunidad de desarrollo o una propuesta de colaboración, escribime.</p>
      </div>
      <div className="profile-links">
        <a className="profile-email" href={`mailto:${profile.email}`}>Escribime por correo</a>
        <a href={profile.github}>Ver perfil de GitHub</a>
      </div>
    </section>
  )
}

function Layout() {
  const navigation = useNavigation()

  return (
    <main className="site">
      {navigation.state === 'loading' && <p role="status">Cargando página…</p>}
      <Outlet />
      <Contact/>
      <ScrollRestoration />
    </main>
  )
}

function ProjectCard({ project }) {
  const casePath = `/proyectos/${encodeURIComponent(project.id)}`
  const stack = project.stack ?? []

  return (
    <article className={project.featured ? 'bento-project is-featured' : 'bento-project'} >
      <Link className="bento-cover" data-theme={project.theme} to={casePath} aria-label={`Ver caso de ${project.title}`}>
        {project.cover ? (
          <img className="bento-image" src={project.cover} alt="" width={project.coverWidth} height={project.coverHeight} decoding="async" />
        ) : (
          <div className="bento-art" aria-hidden="true">
            <span className="art-label">{project.visualLabel ?? project.category}</span>
            <div className="art-flow">
              {(project.visualSteps ?? stack.slice(0, 3)).map((step) => <span key={step}>{step}</span>)}
            </div>
            <span className="art-caption">ESQUEMA CONCEPTUAL</span>
          </div>
        )}
        {project.cover && <span className="bento-open">Captura del proyecto</span>}
      </Link>

      <div className="bento-body">
        {project.category && <p className="bento-category">{project.category}</p>}
        <h3>{project.title}</h3>
        {project.summary && <p className="bento-summary">{project.summary}</p>}

        {stack.length > 0 && (
          <ul className="bento-chips" aria-label="tecnologías">
            {stack.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        )}

        <div className="bento-actions">
          <Link className="case-link" to={casePath}>Ver caso de estudio <span aria-hidden="true">→</span></Link>
          {project.repoUrl && (
            <a className="bento-repo" href={project.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`GitHub de ${project.title}`}>GitHub ↗</a>
          )}
        </div>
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
            <p className="hero-name">{profile.name}</p>
            <h1>{profile.role}</h1>
            <p>Desarrollo aplicaciones web, APIs y soluciones de datos, con foco en arquitectura, calidad y despliegue.</p>
            <div className="hero-actions">
              <a href="#proyectos">Explorar proyectos</a>
              <a href="#contacto">Contacto</a>
            </div>
          </div>
        </header>

        <aside className="bento-stack" aria-labelledby="stack-title">
          <h2 id="stack-title">Tecnologías</h2>
          <ul className="bento-chips">
            {['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'Python', 'Django', 'PostgreSQL', 'MongoDB', 'Docker', 'Git'].map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </aside>
      </div>

      <section id="proyectos" aria-labelledby="projects-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PORTAFOLIO</p>
            <h2 id="projects-title">Proyectos seleccionados</h2>
            <p>Casos de estudio, decisiones técnicas y código fuente.</p>
          </div>
          <span className="project-count">{visible.length} de {projects.length} proyectos</span>
        </div>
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
    heading.current?.focus({ preventScroll: true })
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
      {project.cover && (
        <img
          src={project.cover}
          alt={project.coverAlt ?? ''}
          width={project.coverWidth}
          height={project.coverHeight}
        />
      )}

      {sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}

      {project.highlights?.length > 0 && (
        <section>
          <h2>Aspectos destacados</h2>
          <ul className="highlights">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      )}
      <section>
        <h2>Tecnologías</h2>
        <ul className="bento-chips">{project.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
      </section>
      <div className="links">
        {project.demoUrl && <a href={project.demoUrl}>Abrir demo</a>}
        {project.verificationUrl && (<a href={project.verificationUrl}>Cómo verificar el proyecto</a>)}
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
