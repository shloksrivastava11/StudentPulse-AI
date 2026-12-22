import { useState, useEffect } from 'react'
import { request } from '../services/api'

export const input =
  'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-violet-600'
export const panel =
  'rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm'
export const action =
  'rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-50'
export function Support({ admin = false }) {
  const [rows, set] = useState([]),
    [filter, choose] = useState('All'),
    [error, warn] = useState(''),
    [busy, wait] = useState(false)
  const load = () =>
    request('/support')
      .then(set)
      .catch((e) => warn(e.message))
  useEffect(() => {
    load()
  }, [])
  async function submit(e, id) {
    e.preventDefault()
    const form = e.currentTarget
    warn('')
    wait(true)
    try {
      await request(
        id ? '/admin/support/' + id : '/support',
        id ? 'PUT' : 'POST',
        Object.fromEntries(new FormData(form)),
      )
      if (!id) form.reset()
      choose('All')
      await load()
    } catch (e) {
      warn(e.message)
    } finally {
      wait(false)
    }
  }
  const visible = rows.filter((r) => filter === 'All' || r.status === filter)
  return (
    <section className="space-y-4">
      {!admin && (
        <form className={panel} onSubmit={(e) => submit(e)}>
          <h2 className="text-xl font-bold">Feedback & complaints</h2>
          <select className={input} name="kind" aria-label="Message type">
            <option>Feedback</option>
            <option>Complaint</option>
          </select>
          <textarea
            className={input}
            name="message"
            required
            maxLength={2000}
            rows={4}
            placeholder="Describe your suggestion or issue for the admin team"
          />
          <button disabled={busy} className={action}>
            Send to admin
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <b>{visible.length} requests</b>
        <select
          className={input + ' max-w-44'}
          value={filter}
          aria-label="Filter requests"
          onChange={(e) => choose(e.target.value)}
        >
          {['All', 'Open', 'In progress', 'Resolved'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="text-violet-700" onClick={load}>
          Refresh
        </button>
      </div>
      {visible.map((r) => (
        <article key={r.id} className={panel}>
          <div className="flex flex-wrap justify-between gap-2">
            <b>
              {r.kind} · {r.status}
            </b>
            <small>{new Date(r.at).toLocaleString()}</small>
          </div>
          {admin && (
            <p>
              {r.name} · {r.role}
            </p>
          )}
          <p className="whitespace-pre-wrap break-words">{r.message}</p>
          {r.reply && (
            <p className="whitespace-pre-wrap break-words rounded-xl bg-teal-50 p-3 text-teal-900">
              Admin · {r.reply}
            </p>
          )}
          {admin && (
            <form className="space-y-2" onSubmit={(e) => submit(e, r.id)}>
              <textarea
                name="reply"
                maxLength={2000}
                defaultValue={r.reply}
                placeholder="Reply to sender"
                className={input}
              />
              <div className="flex gap-2">
                <select
                  aria-label="Request status"
                  className={input + ' max-w-48'}
                  name="status"
                  defaultValue={r.status}
                >
                  <option>Open</option>
                  <option>In progress</option>
                  <option>Resolved</option>
                </select>
                <button disabled={busy} className={action}>
                  Save response
                </button>
              </div>
            </form>
          )}
        </article>
      ))}
    </section>
  )
}
