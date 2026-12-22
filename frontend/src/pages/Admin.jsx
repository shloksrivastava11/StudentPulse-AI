import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserCog,
  BriefcaseBusiness,
  ListChecks,
  BookOpen,
  ChartColumn,
  Mic,
  Activity,
  MessagesSquare,
  Settings,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { request, openFile } from '../services/api'
import { Support, panel, action, input } from './Support'
import { Catalog } from './Catalog'
import { Distribution } from '../components/Dashboard'

const links = [
  ['top', 'Dashboard', 'Dashboard Overview & Analytics', LayoutDashboard],
  ['students', 'Students', 'Manage Students', Users],
  ['mentors', 'Mentors', 'Manage Mentors', GraduationCap],
  ['accounts', 'User Accounts', 'Manage User Accounts', UserCog],
  [
    'careers',
    'Career Categories',
    'Manage Career Categories',
    BriefcaseBusiness,
  ],
  [
    'questions',
    'Question Bank',
    'Manage Skill Assessment Questions',
    ListChecks,
  ],
  ['classrooms', 'Classrooms', 'All Classrooms', BookOpen],
  ['assessments', 'Assessment Reports', 'Assessment Reports', ChartColumn],
  ['interviews', 'Interview Reports', 'Mock Interview Reports', Mic],
  ['activity', 'Platform Activity', 'Platform Activity Monitoring', Activity],
  [
    'support',
    'Feedback & Complaints',
    'Feedback & Complaints Management',
    MessagesSquare,
  ],
  ['settings', 'Profile & Settings', 'Profile & Settings', Settings],
]
const date = (value) => (value ? new Date(value).toLocaleString() : '—')
const paths = {
  students: 'users',
  mentors: 'users',
  accounts: 'users',
  careers: 'catalog',
  questions: 'catalog',
}
const muted = 'text-sm text-slate-500'
export default function Admin({ user, onChange, view, go, logout }) {
  const [menu, toggle] = useState(false)
  const current = links.find((l) => l[0] === view) || links[0]
  return (
    <div className="min-h-screen bg-[#f5f6fb] text-slate-900 lg:flex">
      <aside className="bg-[#181436] p-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-auto">
        <div className="flex items-center gap-2 px-2 py-3 text-xl font-bold">
          <ShieldCheck className="text-teal-300" />
          StudentPulse{' '}
          <small className="rounded bg-violet-500/30 px-2 text-xs text-violet-200">
            ADMIN
          </small>
          <button
            aria-label="Toggle menu"
            className="ml-auto lg:hidden"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
        </div>
        <nav
          className={(menu ? 'block' : 'hidden') + ' mt-4 space-y-1 lg:block'}
        >
          {links.map(([id, label, , Icon], i) => (
            <div key={id}>
              {[1, 4, 7, 10].includes(i) && (
                <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-violet-300">
                  {
                    {
                      1: 'People',
                      4: 'Learning',
                      7: 'Insights',
                      10: 'Administration',
                    }[i]
                  }
                </p>
              )}
              <button
                aria-current={view === id ? 'page' : undefined}
                onClick={() => {
                  go(id)
                  toggle(false)
                }}
                className={
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ' +
                  (view === id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-200 hover:bg-white/10')
                }
              >
                <Icon size={17} />
                {label}
              </button>
            </div>
          ))}
          <button
            className="flex items-center gap-3 p-3 text-sm"
            onClick={logout}
          >
            <LogOut size={17} />
            Log out
          </button>
        </nav>
      </aside>
      <main className="mx-auto min-w-0 max-w-7xl flex-1 space-y-5 p-4 md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight">{current[2]}</h1>
          <button
            className="flex items-center gap-2 text-sm font-semibold"
            onClick={() => go('settings')}
          >
            <span className="grid size-9 place-items-center rounded-full bg-violet-100 text-violet-800">
              {user.name[0]}
            </span>
            {user.name}
          </button>
        </header>
        {view === 'support' ? (
          <Support admin />
        ) : (
          <Content
            key={view}
            view={view}
            go={go}
            user={user}
            onChange={onChange}
          />
        )}
      </main>
    </div>
  )
}
function Content({ view, user, go, onChange }) {
  const [data, set] = useState(null),
    [error, warn] = useState(''),
    [message, note] = useState(''),
    [busy, wait] = useState(false)
  async function load() {
    warn('')
    try {
      if (view === 'settings') set({})
      else if (view === 'top')
        set(
          await Promise.all([
            request('/admin/users'),
            request('/admin/summary'),
          ]),
        )
      else set(await request('/admin/' + (paths[view] || 'reports/' + view)))
    } catch (e) {
      warn(e.message)
    }
  }
  useEffect(() => {
    load()
    if (view === 'activity') {
      const timer = setInterval(load, 15000)
      return () => clearInterval(timer)
    }
  }, [view])
  async function save(path, payload, method = 'PUT') {
    if (busy) return false
    wait(true)
    warn('')
    note('')
    try {
      const result = await request(path, method, payload)
      if (path === '/admin/settings') {
        localStorage.setItem('token', result.token)
        onChange(result.user)
      }
      await load()
      note(method === 'POST' ? 'Announcement sent' : 'Changes saved')
      return true
    } catch (e) {
      warn(e.message)
      return false
    } finally {
      wait(false)
    }
  }
  return (
    <>
      {(error || message || busy) && (
        <div
          role="status"
          className={
            'sticky top-2 z-20 flex justify-between rounded-xl border p-3 shadow-sm ' +
            (error ? 'bg-rose-50 text-rose-800' : 'bg-teal-50 text-teal-900')
          }
        >
          <span>{error || (busy ? 'Saving…' : message)}</span>
          <button
            onClick={() => {
              warn('')
              note('')
            }}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}
      {!data && !error && <p>Loading…</p>}
      {error && !data && (
        <button className={action} onClick={load}>
          Retry
        </button>
      )}
      {data && view === 'top' && (
        <Overview users={data[0]} summary={data[1]} go={go} save={save} />
      )}
      {data && paths[view] === 'catalog' && (
        <Catalog data={data} questions={view === 'questions'} save={save} />
      )}
      {Array.isArray(data) && view !== 'top' && (
        <Records
          view={view}
          data={data}
          save={save}
          load={load}
          warn={warn}
          user={user}
        />
      )}
      {view === 'settings' && (
        <form
          className={panel + ' max-w-xl'}
          onSubmit={async (e) => {
            e.preventDefault()
            const f = e.currentTarget
            if (
              await save('/admin/settings', Object.fromEntries(new FormData(f)))
            ) {
              f.current.value = ''
              f.password.value = ''
            }
          }}
        >
          <p className={muted}>Administrator · {user.email}</p>
          <label className="block">
            Full name
            <input
              name="name"
              className={input}
              defaultValue={user.name}
              required
              maxLength={80}
            />
          </label>
          <label className="block">
            Phone
            <input
              name="phone"
              className={input}
              defaultValue={user.phone}
              maxLength={20}
            />
          </label>
          <h3 className="font-bold">Change password</h3>
          <p className={muted}>
            Leave these fields blank to keep your current password. A change
            ends other sessions.
          </p>
          <input
            type="password"
            name="current"
            autoComplete="current-password"
            className={input}
            placeholder="Current password"
          />
          <input
            type="password"
            minLength={8}
            autoComplete="new-password"
            name="password"
            className={input}
            placeholder="New password · 8+ characters"
          />
          <button disabled={busy} className={action}>
            Save settings
          </button>
        </form>
      )}
    </>
  )
}
function Overview({ users, summary: s, go, save }) {
  const students = users.filter((u) => u.role === 'student'),
    mentors = users.filter((u) => u.role === 'mentor')
  const pending = mentors.filter((u) => u.status === 'pending').length
  const stats = [
    [students.length, 'Students', 'students'],
    [mentors.length, 'Mentors', 'mentors'],
    [s.rooms, 'Classrooms', 'classrooms'],
    [s.attempts, 'Skill assessments', 'assessments'],
    [s.average == null ? '—' : s.average + '%', 'Average score', 'assessments'],
    [s.interviews, 'Completed latest interviews', 'interviews'],
    [s.tickets, 'Unresolved requests', 'support'],
    [users.filter((u) => u.active).length, 'Active accounts', 'accounts'],
  ]
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-indigo-950 to-violet-700 p-6 text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-violet-200">
            Mentor verification
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            {pending} pending applications
          </h2>
        </div>
        <button
          onClick={() => go('mentors')}
          className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-indigo-900"
        >
          Review mentors →
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([n, label, key]) => (
          <button
            key={label}
            onClick={() => go(key)}
            className="flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-violet-400"
          >
            <span className="text-3xl font-bold">{n}</span>
            <span className={muted}>{label}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Distribution students={students} />
        <form
          className={panel}
          onSubmit={async (e) => {
            e.preventDefault()
            const f = e.currentTarget
            if (
              await save(
                '/admin/announcements',
                { text: f.elements.text.value },
                'POST',
              )
            )
              f.reset()
          }}
        >
          <h2 className="text-xl font-bold">Platform announcement</h2>
          <textarea
            className={input}
            name="text"
            rows={4}
            required
            maxLength={500}
            placeholder="Share an update with everyone"
          />
          <button className={action}>Send to everyone</button>
        </form>
      </div>
    </>
  )
}
function Records({ view, data, save, load, warn, user }) {
  const [query, search] = useState(''),
    [filter, choose] = useState('All'),
    [limit, show] = useState(20)
  const people = paths[view] === 'users'
  const options = {
    accounts: ['Active', 'Inactive'],
    students: ['Active', 'Inactive'],
    mentors: ['pending', 'approved', 'rejected'],
    interviews: ['Completed', 'In progress'],
  }[view]
  const rows = data.filter(
    (u) =>
      (!['students', 'mentors'].includes(view) || u.role + 's' === view) &&
      (filter === 'All' ||
        (['students', 'accounts'].includes(view)
          ? u.active
            ? 'Active'
            : 'Inactive'
          : u.status) === filter) &&
      (people
        ? [u.name, u.email, u.role, u.careerGoal].join(' ')
        : JSON.stringify(u)
      )
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  function toggle(u) {
    if (
      window.confirm((u.active ? 'Deactivate ' : 'Activate ') + u.email + '?')
    )
      save('/admin/accounts/' + u.id, { active: !u.active })
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-white px-3 py-2">
          <Search size={16} />
          <input
            className="min-w-0 flex-1 outline-none"
            placeholder="Search records"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {options && (
          <select
            className={input + ' max-w-40'}
            value={filter}
            onChange={(e) => choose(e.target.value)}
            aria-label="Filter status"
          >
            {['All', ...options].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <button
          className="flex items-center gap-2 text-sm font-bold text-violet-700"
          onClick={load}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>
      <p className={muted}>
        {rows.length} records{' '}
        {view === 'activity' &&
          '· Last 250 successful actions · Refreshes every 15 seconds'}
        {view === 'interviews' &&
          '· Current and previous interviews per career goal'}
      </p>
      {!rows.length && <div className={panel}>No matching records.</div>}
      {rows.slice(0, limit).map((u, i) =>
        people ? (
          <article key={u.id} className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 break-words">
                <h3 className="font-bold">
                  {u.name}{' '}
                  <small className="font-normal capitalize text-slate-500">
                    · {u.role}
                  </small>
                </h3>
                <p className={muted}>
                  {u.email} {u.phone}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={
                    'rounded-full px-3 py-1 text-xs font-bold ' +
                    (u.active
                      ? 'bg-teal-50 text-teal-800'
                      : 'bg-rose-50 text-rose-700')
                  }
                >
                  {u.active ? 'Active' : 'Inactive'}
                </span>
                {u.id !== user.id && (
                  <button
                    className="text-sm font-bold text-violet-800"
                    onClick={() => toggle(u)}
                  >
                    {u.active ? 'Deactivate' : 'Activate'}
                  </button>
                )}
              </div>
            </div>
            {view === 'students' && (
              <details>
                <summary className="cursor-pointer">
                  {u.careerGoal || 'No career goal'} · {u.readiness.score}%
                  readiness
                </summary>
                <p className="my-2 text-sm">
                  CGPA {u.profile.cgpa ?? '—'} · Attendance{' '}
                  {u.profile.attendance ?? '—'} · {u.projectCount} projects ·{' '}
                  {u.certCount} certificates
                </p>
                {u.readiness.gaps.map((g) => (
                  <p key={g.id}>
                    {g.skill} ·{' '}
                    {g.score == null ? 'Not assessed' : g.score + '%'}
                  </p>
                ))}
              </details>
            )}
            {view === 'mentors' && (
              <>
                <p className={muted}>
                  {[
                    u.mentorProfile.expertise,
                    u.mentorProfile.qualification,
                    u.docType,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <b className="capitalize">{u.status}</b>
                  {u.docId && (
                    <button
                      className="underline"
                      onClick={() =>
                        openFile('/admin/documents/' + u.docId).catch((e) =>
                          warn(e.message),
                        )
                      }
                    >
                      View document
                    </button>
                  )}
                  {['approved', 'rejected']
                    .filter((s) => s !== u.status)
                    .map((s) => (
                      <button
                        key={s}
                        className={s === 'approved' ? action : 'text-rose-700'}
                        onClick={() =>
                          save('/admin/mentors/' + u.id + '/status', {
                            status: s,
                          })
                        }
                      >
                        {s === 'approved' ? 'Approve' : 'Reject'}
                      </button>
                    ))}
                </div>
              </>
            )}
          </article>
        ) : (
          <Report
            key={i + JSON.stringify([u.at, u.name, u.student, u.goal])}
            view={view}
            row={u}
          />
        ),
      )}
      {rows.length > limit && (
        <button className={action} onClick={() => show(limit + 20)}>
          Show more
        </button>
      )}
    </>
  )
}
function Report({ view, row: r }) {
  if (view === 'activity')
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3 text-sm">
        <span>
          <b>{r.actor}</b> · {r.role} · {r.event} {r.target}
        </span>
        <small>{date(r.at)}</small>
      </div>
    )
  if (view === 'classrooms')
    return (
      <details className={panel}>
        <summary className="cursor-pointer">
          <b>{r.name}</b> · {r.students.length} students · {r.tests} tests ·{' '}
          {r.materials} materials<p className={muted}>{r.mentor}</p>
        </summary>
        <p>Class code · {r.code}</p>
        {r.students.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </details>
    )
  return (
    <details className={panel + ' break-words'}>
      <summary className="cursor-pointer">
        <b>{r.student}</b>
        <p className={muted}>
          {r.goal || 'General'} · {date(r.at)}
        </p>
        <strong className="text-violet-700">
          {view === 'assessments'
            ? r.skill + ' · ' + r.score + '% · ' + r.source
            : r.attempt +
              ' · ' +
              r.status +
              ' · ' +
              r.rounds.length +
              ' answers'}
        </strong>
      </summary>
      {view === 'assessments'
        ? r.details.map((d, i) => (
            <div key={i}>
              <b>
                {i + 1}. {d.q}
              </b>
              <p className={d.passed ? 'text-teal-700' : 'text-rose-700'}>
                Selected · {d.selected}
              </p>
              {!d.passed && <p>Correct · {d.correct}</p>}
            </div>
          ))
        : r.rounds.map((t, i) => (
            <div key={i}>
              <b>
                {i + 1}. {t.question}
              </b>
              <p className={muted}>
                {t.mode} · {t.feedback}
              </p>
            </div>
          ))}
    </details>
  )
}
