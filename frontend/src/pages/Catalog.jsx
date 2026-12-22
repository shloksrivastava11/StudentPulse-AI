import { useState, useEffect } from 'react'
import { request } from '../services/api'
import { panel, input, action } from './Support'

export function Catalog({ data, questions, save }) {
  const skills = Object.entries(data.skills).sort((a, b) =>
    a[1].localeCompare(b[1]),
  )
  const [editing, edit] = useState(null),
    [skill, select] = useState(skills[0][0])
  if (questions)
    return (
      <>
        <label className="block max-w-md font-bold">
          Skill
          <select
            className={input}
            value={skill}
            onChange={(e) => select(e.target.value)}
          >
            {skills.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <Bank key={skill} skill={skill} save={save} />
      </>
    )
  function submit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const weights = Object.fromEntries(
      f.getAll('skill').map((key, i) => [key, Number(f.getAll('weight')[i])]),
    )
    save('/admin/catalog', {
      new: !editing.name,
      name: f.get('name'),
      active: f.has('active'),
      project: f.get('project'),
      weights,
    }).then((ok) => {
      if (ok) edit(null)
    })
  }
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm">
          Hidden categories stay available to existing students on that path.
        </p>
        <button
          className={action}
          onClick={() =>
            edit({
              active: true,
              weights: Object.fromEntries(
                skills.slice(0, 4).map(([k]) => [k, 25]),
              ),
            })
          }
        >
          Add category
        </button>
      </div>
      {editing ? (
        <form className={panel} onSubmit={submit} key={editing.name || 'new'}>
          <label className="block">
            Career name
            <input
              name="name"
              className={input}
              readOnly={!!editing.name}
              defaultValue={editing.name}
              required
              maxLength={80}
            />
          </label>
          <label className="block">
            Practice project
            <textarea
              name="project"
              required
              maxLength={500}
              className={input}
              defaultValue={editing.project}
            />
          </label>
          <b>Four skills · total weight 100%</b>
          {Object.entries(editing.weights).map(([key, value]) => (
            <div className="flex items-center gap-2" key={key}>
              <select
                name="skill"
                aria-label="Skill"
                defaultValue={key}
                className={input}
              >
                {skills.map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <input
                className={input + ' max-w-24'}
                aria-label="Weight"
                type="number"
                name="weight"
                min={1}
                max={97}
                required
                defaultValue={value}
              />
              %
            </div>
          ))}
          <label className="block">
            <input
              name="active"
              type="checkbox"
              defaultChecked={editing.active}
            />{' '}
            Available to new students
          </label>
          <button className={action}>Save category</button>{' '}
          <button type="button" onClick={() => edit(null)}>
            Cancel
          </button>
        </form>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {data.careers.map((c) => (
            <article key={c.name} className={panel}>
              <div className="flex justify-between gap-2">
                <b>{c.name}</b>
                <button
                  className="font-bold text-violet-700"
                  onClick={() => edit(c)}
                >
                  Edit
                </button>
              </div>
              <p className="text-sm">{c.project}</p>
              <p className="text-xs text-slate-600">
                {Object.entries(c.weights)
                  .map(([k, v]) => data.skills[k] + ' ' + v + '%')
                  .join(' · ')}
              </p>
              <button
                className="text-sm font-semibold text-violet-800"
                onClick={() =>
                  save('/admin/catalog', { ...c, active: !c.active })
                }
              >
                {c.active ? 'Hide category' : 'Restore category'}
              </button>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function Bank({ skill, save }) {
  const [items, set] = useState(null),
    [error, warn] = useState('')
  const path = '/admin/bank/' + skill
  useEffect(() => {
    request(path)
      .then(set)
      .catch((e) => warn(e.message))
  }, [path])
  if (!items) return <p>{error || 'Loading questions…'}</p>
  const change = (i, patch) =>
    set(items.map((x, j) => (i === j ? { ...x, ...patch } : x)))
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        save(path, { items })
      }}
    >
      <p className="text-sm">
        Practice quizzes draw four questions from this bank. Gemini creates
        fresh questions using the selected topics. Choose the correct option
        using the radio buttons.
      </p>
      {items.map((item, i) => (
        <section key={i} className={panel}>
          <div className="flex justify-between">
            <b>Question {i + 1}</b>
            <button
              type="button"
              disabled={items.length <= 4}
              className="text-rose-700 disabled:opacity-30"
              onClick={() => set(items.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </div>
          <input
            required
            className={input}
            maxLength={100}
            placeholder="Topic"
            value={item.topic}
            onChange={(e) => change(i, { topic: e.target.value })}
          />
          <textarea
            required
            className={input}
            maxLength={600}
            placeholder="Question"
            value={item.q}
            onChange={(e) => change(i, { q: e.target.value })}
          />
          <div className="grid gap-3 lg:grid-cols-2">
            {item.options.map((o, j) => (
              <div className="flex items-center gap-2" key={j}>
                <input
                  name={'answer' + i}
                  type="radio"
                  aria-label={'Correct option ' + (j + 1)}
                  checked={item.correct === j}
                  onChange={() => change(i, { correct: j })}
                />
                <input
                  className={input}
                  maxLength={300}
                  required
                  placeholder={'Option ' + (j + 1)}
                  value={o}
                  onChange={(e) =>
                    change(i, {
                      options: item.options.map((v, k) =>
                        j === k ? e.target.value : v,
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="sticky bottom-0 flex flex-wrap gap-3 rounded-xl border bg-white p-3">
        <button
          type="button"
          disabled={items.length >= 100}
          onClick={() =>
            set([
              ...items,
              { q: '', topic: '', options: ['', '', '', ''], correct: 0 },
            ])
          }
        >
          + Add question
        </button>
        <button className={action}>Save question bank</button>
      </div>
    </form>
  )
}
