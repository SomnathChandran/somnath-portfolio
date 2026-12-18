import { useState } from 'react'
import { ArrowUpRight, Check, Code2, PanelsTopLeft, Send, ToggleRight } from 'lucide-react'
import { projects, type Project } from '../profile'

const samples = [
  {
    path: '/api/schools/101',
    status: '200 OK',
    data: { id: 101, name: 'Lakeview School', city: 'Chennai' },
  },
  {
    path: '/api/schools/101/classes',
    status: '200 OK',
    data: { schoolId: 101, classes: ['6A', '6B', '7A'] },
  },
  { path: '/api/schools/999', status: '404 Not Found', data: { error: 'School not found', id: 999 } },
]
function AdminArt() {
  return (
    <div className="thumb peach" aria-hidden="true">
      <div className="admin-window">
        <div className="admin-sidebar">
          <b>
            <PanelsTopLeft size={16} /> Cutoffer
          </b>
          <span>Overview</span>
          <span>Offers</span>
          <span>Products</span>
          <span>Settings</span>
        </div>
        <div className="admin-form">
          <strong>Offer builder</strong>
          <small>Offer name</small>
          <div>Summer sale</div>
          <section>
            Active <ToggleRight color="#ed6327" size={22} />
          </section>
          <b>Save changes</b>
        </div>
      </div>
    </div>
  )
}
function ApiArt() {
  return (
    <div className="thumb api-art" aria-hidden="true">
      <div className="api-window">
        <div>
          <Code2 size={16} /> School Board API <span>25+ endpoints</span>
        </div>
        <div>
          <em>GET</em> /api/schools/101 <Send size={14} />
        </div>
        <div>
          <span>Response</span>
          <em>200 OK</em>
        </div>
        <pre>
          {'{\n  "id": 101,\n  "name": '}
          <i>"Lakeview School"</i>
          {',\n  "city": '}
          <i>"Chennai"</i>
          {'\n}'}
        </pre>
      </div>
    </div>
  )
}
export function Work({ open }: { open: (item: Project) => void }) {
  return (
    <section id="work" className="work wrap">
      <h2>
        Selected work<span>.</span>
      </h2>
      <div className="project-grid">
        {projects.map((project) => (
          <button
            className="project"
            key={project.id}
            onClick={() => open(project)}
            aria-haspopup="dialog"
            aria-label={'Explore ' + project.title + ' and try the demo'}
          >
            {project.id === 'cutoffer' ? <AdminArt /> : <ApiArt />}
            <div className="project-caption">
              <div>
                <strong>{project.title}</strong>
                <span>{project.stack.join('  ·  ')}</span>
              </div>
              <span className="arrow">
                <ArrowUpRight size={21} />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
function OfferForm() {
  const [name, setName] = useState('Summer sale')
  const [active, setActive] = useState(true)
  const [saved, setSaved] = useState(false)
  const valid = name.trim().length > 1
  return (
    <form
      className="demo"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) setSaved(true)
      }}
    >
      <label htmlFor="offer">Offer name</label>
      <input
        id="offer"
        value={name}
        required
        maxLength={38}
        aria-invalid={!valid}
        aria-describedby={valid ? undefined : 'name-error'}
        onChange={(e) => {
          setName(e.target.value)
          setSaved(false)
        }}
      />
      {!valid && (
        <small role="alert" id="name-error">
          Enter at least two characters.
        </small>
      )}
      <label className="checkbox">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => {
            setActive(e.target.checked)
            setSaved(false)
          }}
        />
        Active offer
      </label>
      <div className="demo-result">
        <b>{name.trim() || 'Untitled offer'}</b> <span>{active ? 'Active' : 'Draft'}</span>
      </div>
      <button className="btn primary" disabled={!valid || saved}>
        {saved ? (
          <>
            <Check size={16} /> Saved in demo
          </>
        ) : (
          'Save example'
        )}
      </button>
      <span role="status" className="sr">
        {saved ? 'Saved in this demo' : ''}
      </span>
    </form>
  )
}
function RequestDemo() {
  const [chosen, setChosen] = useState(0)
  const [response, setResponse] = useState<(typeof samples)[number]>()
  return (
    <div className="demo">
      <label htmlFor="route">Sample GET request</label>
      <select
        id="route"
        value={chosen}
        onChange={(e) => {
          setChosen(Number(e.target.value))
          setResponse(undefined)
        }}
      >
        {samples.map((item, i) => (
          <option value={i} key={item.path}>
            {item.path}
          </option>
        ))}
      </select>
      <button className="btn primary" onClick={() => setResponse(samples[chosen])}>
        Run request <Send size={16} />
      </button>
      <div className="response" aria-live="polite">
        {response ? (
          <>
            <b className={response.status.startsWith('2') ? 'ok' : 'missing'}>{response.status}</b>
            <pre>{JSON.stringify(response.data, null, 2)}</pre>
          </>
        ) : (
          'Waiting for a request…'
        )}
      </div>
    </div>
  )
}
export function ProjectDetail({ project }: { project: Project }) {
  return (
    <>
      <p className="kicker">Project</p>
      <h2 id="dialog-heading">{project.title}</h2>
      <p>{project.summary}</p>
      <small className="stack-line">{project.stack.join('  ·  ')}</small>
      <h3>Illustrative demo</h3>
      <p>{project.note}</p>
      {project.id === 'cutoffer' ? <OfferForm /> : <RequestDemo />}
    </>
  )
}
