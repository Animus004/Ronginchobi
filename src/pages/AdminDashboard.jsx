import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Plus, RefreshCw } from 'lucide-react'
import { Brand, LanguageSwitch } from '../components/Navbar'
import { useLang } from '../context/LangContext'
import { defaultSettings, pillars } from '../data/catalog'
import { galleryCategories, localize, pricingUnits } from '../data/translations'
import { imageSource, videoSource } from '../lib/media'
import { formatRange, instagramLink, whatsappLink } from '../lib/quote'
import { isStudioAdmin, supabase } from '../lib/supabase'

const contactFields = [
  { name: 'email', label: 'email', type: 'email', maxLength: 254 },
  { name: 'phone', label: 'phone', type: 'tel', maxLength: 32 },
  { name: 'whatsapp_number', label: 'waNumber', type: 'tel', maxLength: 24 },
  { name: 'instagram_handle', label: 'igHandle', maxLength: 31 },
  { name: 'location_en', label: 'locationEn', maxLength: 160 },
  { name: 'location_bn', label: 'locationBn', maxLength: 160 },
]

const bilingualFields = [
  { name: 'title_en', label: 'titleEn', maxLength: 160 },
  { name: 'title_bn', label: 'titleBn', maxLength: 160 },
  { name: 'description_en', label: 'descriptionEn', type: 'textarea', maxLength: 1200 },
  { name: 'description_bn', label: 'descriptionBn', type: 'textarea', maxLength: 1200 },
]

const sortField = { name: 'sort_order', label: 'sort', type: 'number', min: -2147483648, max: 2147483647, required: true }
const records = {
  services: {
    table: 'services', flag: 'active', defaults: { pillar: 'cinema', pricing_unit: 'flat', active: true, sort_order: 0 },
    fields: [
      { name: 'pillar', label: 'pillar', options: pillars },
      ...bilingualFields,
      { name: 'price_min', label: 'minPrice', type: 'number', min: 0, max: 10000000, required: true },
      { name: 'price_max', label: 'maxPrice', type: 'number', min: 0, max: 10000000, required: true },
      { name: 'pricing_unit', label: 'unit', options: pricingUnits },
      sortField, { name: 'active', label: 'active', type: 'checkbox' },
    ],
  },
  gallery: {
    table: 'gallery_items', flag: 'published', defaults: { category: 'wedding', published: true, sort_order: 0 },
    fields: [
      ...bilingualFields,
      { name: 'category', label: 'category', options: galleryCategories },
      contactFields[4], contactFields[5],
      { name: 'image_url', label: 'image', required: true, maxLength: 2048 },
      { name: 'embed_url', label: 'embed', type: 'url', maxLength: 2048 },
      sortField, { name: 'published', label: 'published', type: 'checkbox' },
    ],
  },
}

function FormFields({ fields, row }) {
  const { t, lang } = useLang()
  return <div className="admin-fields">
    {fields.map(({ name, label, type, options, ...props }) => {
      const value = row[name] ?? ''
      return type === 'checkbox'
        ? <label key={name} className="admin-check"><input type="checkbox" name={name} defaultChecked={value} />{t[label]}</label>
        : <label key={name} className={`field ${type === 'textarea' || name.endsWith('_url') ? 'full-field' : ''}`}>
          <span>{t[label]}</span>
          {options ? <select name={name} defaultValue={value} required>
            {options.map((item) => typeof item === 'string'
              ? <option key={item} value={item}>{t[item]}</option>
              : <option key={item.id} value={item.id}>{localize(item, 'title', lang)}</option>)}
          </select> : type === 'textarea' ? <textarea name={name} defaultValue={value} rows={3} {...props} />
            : <input name={name} type={type || 'text'} defaultValue={value} {...props} />}
        </label>
    })}
  </div>
}

function formValues(event, fields) {
  const form = new FormData(event.currentTarget)
  return Object.fromEntries(fields.map(({ name, type }) => [
    name, type === 'checkbox' ? form.has(name) : type === 'number' ? Number(form.get(name)) : String(form.get(name)).trim(),
  ]))
}

function Notice({ id, error = false }) {
  const { t } = useLang()
  return id && <p className={error ? 'form-error' : 'form-notice'} role={error ? 'alert' : 'status'}>{t[id]}</p>
}

function Login() {
  const { t } = useLang()
  const [error, setError] = useState(false)
  const [pending, setPending] = useState(false)
  async function signIn(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true)
    setError(false)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: String(data.get('email')).trim(), password: String(data.get('password')) })
      if (signInError) throw signInError
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }
  return <form className="admin-panel admin-login" onSubmit={signIn}>
    <h1>{t.adminLogin}</h1>
    <fieldset disabled={pending}>
      <label className="field"><span>{t.email}</span><input name="email" type="email" autoComplete="username" required /></label>
      <label className="field"><span>{t.password}</span><input name="password" type="password" autoComplete="current-password" required /></label>
      <Notice id={error && 'loginError'} error />
      <button className="button button-primary w-full" type="submit">{pending ? t.loading : t.login}</button>
    </fieldset>
  </form>
}

function RecordEditor({ kind }) {
  const { lang, t, locale } = useLang()
  const config = records[kind]
  const [rows, setRows] = useState(null)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const form = useRef(null)
  useEffect(() => {
    const request = new AbortController()
    async function load() {
      const { data, error: loadError } = await supabase.from(config.table).select('*').order('sort_order').order('id').abortSignal(request.signal)
      if (request.signal.aborted) return
      if (loadError) setError('loadError')
      setRows(data || [])
    }
    void load()
    return () => request.abort()
  }, [config])

  function edit(row) {
    setError('')
    setNotice('')
    setEditing(row)
  }

  useEffect(() => {
    if (editing) form.current?.querySelector('input, select')?.focus()
  }, [editing])

  async function save(event) {
    event.preventDefault()
    const values = formValues(event, config.fields)
    const id = editing.id || editing.draftId
    if (!values.title_en && !values.title_bn) return setError('needsTitle')
    if (kind === 'services' && values.price_max < values.price_min) return setError('badRange')
    if (kind === 'gallery') {
      if (!imageSource(values.image_url) || (values.embed_url && !videoSource(values.embed_url))) return setError('invalidMedia')
      values.embed_url ||= null
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const table = supabase.from(config.table)
      const query = editing.id ? table.update(values).eq('id', id) : table.upsert({ ...values, id })
      const { data, error: saveError } = await query.select().single()
      if (saveError) throw saveError
      setRows((previous) => [...previous.filter((row) => row.id !== id), data].sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id)))
      setEditing(null)
      setNotice('saved')
    } catch {
      setError('adminSaveError')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    if (!window.confirm(t.deleteConfirm)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { error: deleteError } = await supabase.from(config.table).delete().eq('id', id).select('id').single()
      if (deleteError) throw deleteError
      setRows((previous) => previous.filter((row) => row.id !== id))
      if (editing?.id === id) setEditing(null)
    } catch {
      setError('deleteError')
    } finally {
      setBusy(false)
    }
  }

  return <section className="admin-panel">
    <div className="admin-panel-head">
      <h2>{t[kind]}</h2>
      <button className="button button-primary" type="button" disabled={busy || !rows} onClick={() => edit({ ...config.defaults, draftId: crypto.randomUUID() })}><Plus size={17} />{t.new}</button>
    </div>
    <Notice id={error} error />
    <Notice id={notice} />
    {editing && <form ref={form} key={editing.id || editing.draftId} className="admin-edit" onSubmit={save}>
      <fieldset disabled={busy}>
        <legend>{editing.id ? t.edit : t.new}</legend>
        <FormFields fields={config.fields} row={editing} />
        <div className="admin-actions">
          <button className="button button-primary" type="submit">{t.save}</button>
          <button className="button button-outline" type="button" onClick={() => edit(null)}>{t.cancel}</button>
        </div>
      </fieldset>
    </form>}
    {rows?.map((row) => <article className="admin-list-row" key={row.id}>
      <div>
        <strong>{localize(row, 'title', lang)}</strong>
        <p>{kind === 'services' ? `${formatRange({ min: row.price_min, max: row.price_max }, locale)} · ${t[row.pricing_unit]}` : t[row.category]} · {row[config.flag] ? t[config.flag] : t.draft}</p>
      </div>
      <div className="admin-actions">
        <button type="button" className="button button-outline" disabled={busy} onClick={() => edit(row)}>{t.edit}</button>
        <button type="button" className="text-link" disabled={busy} onClick={() => remove(row.id)}>{t.delete}</button>
      </div>
    </article>)}
    {!rows && <p role="status">{t.loading}</p>}
    {rows?.length === 0 && !error && <p>{t.empty}</p>}
  </section>
}

function ContactSettings() {
  const { t } = useLang()
  const [row, setRow] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const request = new AbortController()
    async function load() {
      const { data, error: loadError } = await supabase.from('site_settings').select('*').eq('id', 1).abortSignal(request.signal).maybeSingle()
      if (request.signal.aborted) return
      if (loadError) setError('loadError')
      else setRow(data ?? defaultSettings)
    }
    void load()
    return () => request.abort()
  }, [])

  async function save(event) {
    event.preventDefault()
    const values = formValues(event, contactFields)
    const { whatsapp_number, instagram_handle } = values
    setNotice('')
    if ((whatsapp_number && (!/^[+\d ().-]+$/.test(whatsapp_number) || !whatsappLink(whatsapp_number))) ||
      (instagram_handle && !instagramLink(instagram_handle))) return setError('adminSaveError')
    values.whatsapp_number = whatsapp_number.replace(/\D/g, '')
    values.instagram_handle = instagram_handle.replace(/^@/, '')
    setError('')
    setBusy(true)
    try {
      const { error: saveError } = await supabase.from('site_settings').upsert({ id: 1, ...values })
      if (saveError) throw saveError
      setRow({ id: 1, ...values })
      setNotice('saved')
    } catch {
      setError('adminSaveError')
    } finally {
      setBusy(false)
    }
  }
  return <section className="admin-panel">
    <h2>{t.settings}</h2>
    <Notice id={error} error />
    <Notice id={notice} />
    {row ? <form key={JSON.stringify(row)} onSubmit={save}><fieldset disabled={busy}>
      <FormFields fields={contactFields} row={row} />
      <div className="admin-actions"><button className="button button-primary" type="submit">{t.save}</button></div>
    </fieldset></form> : !error && <p role="status">{t.loading}</p>}
  </section>
}

const pageSize = 30
const leadStatuses = ['new', 'contacted', 'closed']

function mergeLeads(current, incoming) {
  const rows = new Map(current.map((lead) => [lead.id, lead]))
  for (const lead of incoming) rows.set(lead.id, lead)
  return [...rows.values()].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id))
}

function Leads() {
  const { lang, t, locale } = useLang()
  const [rows, setRows] = useState(null)
  const [cursor, setCursor] = useState(null)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(null)
  const [live, setLive] = useState(false)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const loadOlder = useRef(null)
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

  useEffect(() => {
    const request = new AbortController()
    const channel = supabase.channel(`studio-leads-${crypto.randomUUID()}`)
    const changes = new Map()
    let revision = 0
    let sequence = 0
    async function load(before = null) {
      if (request.signal.aborted) return
      const attempt = ++sequence
      const startedAt = revision
      setBusy(true)
      setError('')
      let query = supabase.from('leads').select('*').order('created_at', { ascending: false }).order('id', { ascending: false }).limit(pageSize + 1)
      if (before) query = query.or(`created_at.lt.${before.created_at},and(created_at.eq.${before.created_at},id.lt.${before.id})`)
      const { data, error: loadError } = await query.abortSignal(request.signal)
      if (request.signal.aborted || attempt !== sequence) return
      setBusy(false)
      if (loadError) return setError('loadError')
      const page = data.slice(0, pageSize)
      const recent = [...changes.values()].filter((change) => change.revision > startedAt).map((change) => change.row)
      setCursor(data.length > pageSize ? page.at(-1) : null)
      setRows((previous) => mergeLeads(before ? previous ?? [] : [], [...page, ...recent]))
      for (const [id, change] of changes) if (change.revision <= startedAt) changes.delete(id)
    }
    loadOlder.current = load
    function receive({ new: row }) {
      changes.set(row.id, { row, revision: ++revision })
      setRows((previous) => mergeLeads(previous ?? [], [row]))
    }
    void load()
    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'leads' }, receive)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'leads' }, receive)
      .subscribe((status) => {
        if (request.signal.aborted) return
        setLive(status === 'SUBSCRIBED')
        if (status === 'SUBSCRIBED') void load()
      })
    return () => {
      request.abort()
      void supabase.removeChannel(channel)
      loadOlder.current = null
    }
  }, [refresh])

  async function changeStatus(id, status) {
    setEditing(id)
    setError('')
    try {
      const { data, error: updateError } = await supabase.from('leads').update({ status }).eq('id', id).select().single()
      if (updateError) throw updateError
      setRows((previous) => mergeLeads(previous ?? [], [data]))
    } catch {
      setError('adminSaveError')
    } finally {
      setEditing(null)
    }
  }

  return <section className="admin-panel">
    <div className="admin-panel-head">
      <div><h2>{t.leads}</h2><p className={live ? 'live-status is-live' : 'live-status'} role="status">{live ? t.live : t.reconnecting}</p></div>
      <button className="button button-outline" type="button" disabled={busy} onClick={() => setRefresh((value) => value + 1)}><RefreshCw size={16} />{t.refresh}</button>
    </div>
    <Notice id={error} error />
    {!rows && !error && <p role="status">{t.loading}</p>}
    {rows?.length === 0 && <p>{t.empty}</p>}
    <div className="lead-list">
      {rows?.map((lead) => <article className="lead-card" key={lead.id}>
        <p className="eyebrow">{t[lead.request_type === 'quote' ? 'leadQuote' : 'leadCall']} · {date.format(new Date(lead.created_at))}</p>
        <h3>{lead.name}</h3>
        <p>{[lead.email, lead.phone].filter(Boolean).join(' · ')}</p>
        <dl>
          <div><dt>{t.eventType}</dt><dd>{t[lead.event_type]}</dd></div>
          <div><dt>{t.eventDays}</dt><dd>{lead.event_days.toLocaleString(locale)}</dd></div>
          <div><dt>{t.guests}</dt><dd>{lead.guest_count.toLocaleString(locale)}</dd></div>
          {lead.estimate_min !== null && <div><dt>{t.estimate}</dt><dd>{formatRange({ min: lead.estimate_min, max: lead.estimate_max }, locale)}</dd></div>}
        </dl>
        {lead.selected_services.length > 0 && <p>{t.included} · {lead.selected_services.map((service) => localize(service, 'title', lang)).filter(Boolean).join(', ')}</p>}
        {lead.notes && <p className="lead-notes">{lead.notes}</p>}
        <p className="quote-reference">{t.reference} <code>{lead.id}</code></p>
        <label className="field lead-status"><span>{t.status}</span>
          <select value={lead.status} disabled={Boolean(editing)} onChange={(event) => changeStatus(lead.id, event.target.value)}>
            {leadStatuses.map((status) => <option key={status} value={status}>{t[`lead_${status}`]}</option>)}
          </select>
        </label>
      </article>)}
    </div>
    {cursor && <button className="button button-outline" disabled={busy} type="button" onClick={() => loadOlder.current?.(cursor)}>{t.older}</button>}
  </section>
}

function Workspace() {
  const { t } = useLang()
  const [tab, setTab] = useState('leads')
  return <>
    <h1>{t.admin}</h1>
    <div className="filters admin-tabs" role="group" aria-label={t.admin}>
      {['leads', 'services', 'gallery', 'settings'].map((id) => <button type="button" key={id} className="chip" aria-pressed={id === tab} onClick={() => setTab(id)}>{t[id]}</button>)}
    </div>
    {tab === 'leads' ? <Leads /> : tab === 'settings' ? <ContactSettings /> : <RecordEditor key={tab} kind={tab} />}
  </>
}

export default function AdminDashboard() {
  const { t } = useLang()
  const [session, setSession] = useState(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const previousTitle = document.title
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.append(robots)
    document.title = `${t.admin} | ${t.brand}`
    return () => {
      robots.remove()
      document.title = previousTitle
    }
  }, [t])

  async function signOut() {
    setError('')
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
    if (signOutError) setError('loadError')
  }

  return <div className="admin-site">
    <header className="site-header">
      <div className="shell header-inner">
        <Brand href="/" />
        <div className="header-actions">
          <LanguageSwitch />
          <Link className="text-link" to="/">{t.home}</Link>
          {session && <button type="button" className="button button-outline" onClick={signOut}><LogOut size={16} />{t.logout}</button>}
        </div>
      </div>
    </header>
    <main className="shell admin-main">
      <Notice id={error} error />
      {!supabase ? <Notice id="configure" /> : session === undefined ? <p role="status">{t.loading}</p> : !session ? <Login />
        : isStudioAdmin(session) ? <Workspace /> : <Notice id="denied" error />}
    </main>
  </div>
}
