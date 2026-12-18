import { useLayoutEffect, useRef } from 'react'
import { Printer, X } from 'lucide-react'
import { profile, roles, projects, contacts, type Project } from '../profile'
import { ProjectDetail } from './Projects'

function Resume() {
  return (
    <article className="resume">
      <p className="kicker">Résumé</p>
      <h2 id="dialog-heading">{profile.name}</h2>
      <p>
        {profile.headline} · {profile.location}
      </p>
      {contacts.length > 0 && (
        <p className="resume-contacts">
          {contacts.map((c) => (
            <a href={c.url} key={c.label}>
              {c.url.replace('mailto:', '')}
            </a>
          ))}
        </p>
      )}
      <h3>Experience</h3>
      {roles.map((r) => (
        <section key={r.company}>
          <b>
            {r.role} · {r.company}
          </b>
          <p>{r.summary}</p>
        </section>
      ))}
      <h3>Projects</h3>
      {projects.map((p) => (
        <section key={p.id}>
          <b>{p.title}</b>
          <p>{p.summary}</p>
        </section>
      ))}
      <h3>Technical skills</h3>
      <p>
        React, TypeScript, JavaScript, HTML, CSS, Storybook, Axios, Java, Spring Boot, REST APIs, JPA,
        SQL, MySQL and Git.
      </p>
      <p>Basic familiarity with Zoho Creator, Deluge and workflow automation.</p>
      <h3>Education and training</h3>
      <p>Bachelor of Engineering, 2023 · Java full-stack development training</p>
      <button className="btn primary" onClick={() => window.print()}>
        <Printer size={17} />
        Print or save PDF
      </button>
    </article>
  )
}

export function Details({ item, close }: { item: Project | 'resume'; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => {
      dialog.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <button className="circle close" aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
        {item === 'resume' ? <Resume /> : <ProjectDetail project={item} />}
      </div>
    </dialog>
  )
}
