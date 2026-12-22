import { useState } from 'react'
import { request } from '../services/api'
import { button } from '../components/Field'
import { ListChecks } from 'lucide-react'

const input =
  'block w-full min-w-0 rounded-xl border border-slate-200 bg-white p-3 text-slate-900'
const letters = 'ABCD'

export function McqDraft({ path, sources, rows, setRows, publishing }) {
  const [source, pick] = useState(''),
    [method, choose] = useState('gemini')
  const [busy, wait] = useState(false),
    [error, warn] = useState('')
  async function convert(e) {
    const form = e.currentTarget.form
    const data = new FormData()
    data.set('method', method)
    data.set('source', source)
    data.set('count', form.elements.count.value)
    if (!source) {
      const file = form.elements.document.files[0]
      if (!file || file.size > 5 * 1024 * 1024)
        return warn('Choose a PDF up to 5 MB.')
      data.set('pdf', file)
    }
    wait(true)
    warn('')
    try {
      const draft = await request(path + '/mcq-draft', 'POST', data)
      setRows(draft.items)
    } catch (e) {
      warn(e.message)
    } finally {
      wait(false)
    }
  }
  const update = (index, change) =>
    setRows(rows.map((r, i) => (i === index ? { ...r, ...change } : r)))
  return (
    <section className="space-y-4">
      <fieldset
        disabled={busy || publishing || rows.length > 0}
        className="space-y-3 disabled:opacity-70"
      >
        <label className="block">
          PDF source
          <select
            className={input}
            value={source}
            onChange={(e) => pick(e.target.value)}
          >
            <option value="">Upload a new PDF</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {!source && (
          <input
            className={input}
            type="file"
            name="document"
            aria-label="Source PDF"
            accept=".pdf,application/pdf"
          />
        )}
        <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
          <label>
            Conversion
            <select
              className={input}
              value={method}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="gemini">Generate MCQs with Gemini</option>
              <option value="import">Import existing A–D questions</option>
            </select>
          </label>
          <label>
            Max questions
            <select className={input} name="count" defaultValue="5">
              {Array.from({ length: 20 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-sm text-slate-600">
          {method === 'gemini'
            ? 'The selected PDF will be sent to Gemini. Use notes, scans or a question paper without private student information.'
            : 'Use a text PDF with numbered questions and A) through D) on separate lines. An optional Answer: B line sets the key. Check the imported count.'}
        </p>
        {!rows.length && (
          <button type="button" className={button} onClick={convert}>
            {busy ? 'Reading PDF…' : 'Convert PDF to MCQs'}
          </button>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-rose-700">
          {error}
        </p>
      )}
      {rows.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <b>
              {rows.length} questions · {rows.length} marks
            </b>
            <button
              type="button"
              className="text-violet-700"
              onClick={() => {
                if (window.confirm('Discard the draft and choose another PDF?'))
                  setRows([])
              }}
            >
              Change PDF
            </button>
          </div>
          <p className="text-sm">
            Review the text and select one correct answer per question. Only the
            MCQs are shared with students.
          </p>
          {rows.map((r, i) => (
            <fieldset
              className="space-y-3 rounded-xl border border-violet-100 bg-white p-4"
              key={i}
            >
              <div className="flex justify-between">
                <b>Question {i + 1}</b>
                {rows.length > 1 && (
                  <button
                    className="text-rose-700"
                    type="button"
                    onClick={() => setRows(rows.filter((_, j) => i !== j))}
                  >
                    Remove
                  </button>
                )}
              </div>
              <textarea
                className={input}
                aria-label={'Question ' + (i + 1)}
                required
                maxLength={1200}
                value={r.q}
                onChange={(e) => update(i, { q: e.target.value })}
              />
              {r.options.map((o, j) => (
                <div
                  key={j}
                  className={
                    'flex items-center gap-2 rounded-lg p-1 ' +
                    (r.correct === j ? 'bg-teal-100' : '')
                  }
                >
                  <label className="flex cursor-pointer items-center gap-2 px-2">
                    <input
                      name={'correct' + i}
                      type="radio"
                      required
                      checked={r.correct === j}
                      onChange={() => update(i, { correct: j })}
                    />
                    {letters[j]}
                  </label>
                  <input
                    required
                    maxLength={500}
                    className={input}
                    aria-label={'Option ' + letters[j]}
                    value={o}
                    onChange={(e) =>
                      update(i, {
                        options: r.options.map((v, k) =>
                          j === k ? e.target.value : v,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </fieldset>
          ))}
        </>
      )}
    </section>
  )
}

export function Choices({ questions, value, onChange, status, busy, finish }) {
  const answered = value.replaceAll('-', '').length
  function select(i, letter) {
    onChange(value.slice(0, i) + letter + value.slice(i + 1))
  }
  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 pb-28">
      {questions.map((q, i) => (
        <fieldset
          key={i}
          disabled={busy}
          className="space-y-3 rounded-2xl border bg-white p-5 shadow-sm"
        >
          <h3 className="whitespace-pre-wrap break-words font-bold">
            {i + 1}. {q.q}
          </h3>
          {q.options.map((o, j) => (
            <label
              key={j}
              className={
                'flex cursor-pointer items-start gap-3 rounded-xl border p-3 ' +
                (value[i] === letters[j]
                  ? 'border-violet-500 bg-violet-50'
                  : 'hover:bg-slate-50')
              }
            >
              <input
                className="mt-1 accent-violet-700"
                name={'answer' + i}
                type="radio"
                checked={value[i] === letters[j]}
                onChange={() => select(i, letters[j])}
              />
              <b>{letters[j]}.</b>
              <span className="min-w-0 break-words">{o}</span>
            </label>
          ))}
          {value[i] !== '-' && (
            <button
              className="text-sm text-violet-700"
              onClick={() => select(i, '-')}
            >
              Clear selection
            </button>
          )}
        </fieldset>
      ))}
      <footer className="fixed inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 border-t bg-white p-3 shadow-lg">
        <ListChecks />
        <b>
          {answered}/{questions.length} answered
        </b>
        <small role="status">{status}</small>
        <button className={button} disabled={busy} onClick={finish}>
          Submit test
        </button>
      </footer>
    </div>
  )
}

export function AnswerKey({ rows, response }) {
  return rows.map((q, i) => (
    <div className="my-3 space-y-1 rounded-xl border bg-white p-3" key={i}>
      <b>
        {i + 1}. {q.q}
      </b>
      {q.options.map((o, j) => (
        <p
          key={j}
          className={q.correct === j ? 'font-semibold text-teal-700' : ''}
        >
          {letters[j]}. {o} {q.correct === j && '✓'}
        </p>
      ))}
      {response !== undefined && (
        <p>
          Student selected ·{' '}
          {response[i] && response[i] !== '-' ? response[i] : 'Skipped'}
        </p>
      )}
    </div>
  ))
}
