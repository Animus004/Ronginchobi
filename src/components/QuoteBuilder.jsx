import { useRef, useState } from 'react'
import { Check, ChevronDown, Clipboard, Instagram, MessageCircle } from 'lucide-react'
import { pillars } from '../data/catalog'
import { eventTypes, localize } from '../data/translations'
import { useLang } from '../context/LangContext'
import { enquiryMessage, estimateQuote, formatRange, instagramLink, limits, validQuantity, whatsappLink } from '../lib/quote'
import { supabase } from '../lib/supabase'
import SectionHeading from './SectionHeading'
import { ChapterPrint, PrintDeparture } from './AlbumPrints'

function SavedRequest({ lead, settings, onReset }) {
  const { t, locale } = useLang()
  const [copyState, setCopyState] = useState('')
  const message = enquiryMessage(lead, t, locale)
  const whatsapp = whatsappLink(settings.whatsapp_number, message)
  const instagram = instagramLink(settings.instagram_handle, lead.id)

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      setCopyState('copied')
    } catch {
      setCopyState('copyError')
    }
  }

  return (
    <div className="quote-success" role="region" aria-label={t.sent}>
      <p className="success-title" role="status"><Check size={20} />{t.sent}</p>
      <p>{t.sentCopy}</p>
      <p className="quote-reference">{t.reference}<br /><code>{lead.id}</code></p>
      <div className="message-actions">
        {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" className="button button-primary"><MessageCircle size={17} />{t.whatsapp}</a>}
        {instagram && <a href={instagram} target="_blank" rel="noreferrer" className="button button-outline"><Instagram size={17} />{t.instagram}</a>}
      </div>
      <label className="field"><span>{t.message}</span>
        <textarea readOnly value={message} rows={4} onFocus={(event) => event.currentTarget.select()} />
      </label>
      <button className="text-link inline-flex items-center gap-2" type="button" onClick={copyMessage}><Clipboard size={16} />{t.copy}</button>
      {copyState && <p role="status">{t[copyState]}</p>}
      <button className="button button-outline w-full" type="button" onClick={onReset}>{t.newRequest}</button>
    </div>
  )
}

export default function QuoteBuilder({ services, liveCatalog, settings, openPillars, togglePillar }) {
  const { lang, t, locale } = useLang()
  const [eventType, setEventType] = useState(eventTypes[0])
  const [days, setDays] = useState('1')
  const [guests, setGuests] = useState('150')
  const [selected, setSelected] = useState([])
  const [requestType, setRequestType] = useState(null)
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState('')
  const [saved, setSaved] = useState(null)
  const submission = useRef(null)
  const sending = useRef(false)
  const selectedServices = services.filter((service) => selected.includes(service.id))
  const validDetails = validQuantity(days, limits.days) && validQuantity(guests, limits.guests)
  const canQuote = validDetails && selectedServices.length > 0
  const estimate = canQuote ? estimateQuote(selectedServices, Number(days), Number(guests)) : null
  const count = new Intl.NumberFormat(locale)

  function toggleService(id) {
    setSelected((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : ids.length < limits.services ? [...ids, id] : ids)
  }

  function begin(type) {
    setFormError('')
    setRequestType(type)
  }

  async function submit(event) {
    event.preventDefault()
    if (!supabase || sending.current || !validDetails || (requestType === 'quote' && (!canQuote || !liveCatalog))) return
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name')).trim()
    const email = String(form.get('email')).trim()
    const phone = String(form.get('phone')).trim()
    if (!email && !phone) {
      setFormError('contactRequired')
      return
    }
    if (!name) {
      event.currentTarget.elements.name.focus()
      return
    }
    if (phone && !/^[+\d ().-]+$/.test(phone)) {
      setFormError('phoneInvalid')
      return
    }
    if (phone && !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
      setFormError('phoneInvalid')
      return
    }

    const quote = requestType === 'quote'
    const payload = {
      name, email: email || null, phone: phone || null,
      notes: String(form.get('notes')).trim(),
      event_type: eventType, event_days: Number(days), guest_count: Number(guests),
      request_type: requestType, language: lang,
      selected_services: liveCatalog ? selectedServices.map(({ id }) => ({ id })) : [],
      estimate_min: quote ? estimate.min : null, estimate_max: quote ? estimate.max : null,
    }
    const fingerprint = JSON.stringify(payload)
    if (submission.current?.fingerprint !== fingerprint) {
      submission.current = { fingerprint, id: crypto.randomUUID() }
    }
    const lead = { ...payload, id: submission.current.id }
    sending.current = true
    setPending(true)
    setFormError('')
    try {
      const { error } = await supabase.from('leads').insert(lead)
      // The lead ID is the only unique constraint and is reused for an identical retry.
      if (error && error.code !== '23505') throw error
      setSaved(lead)
      setRequestType(null)
      submission.current = null
    } catch (error) {
      setFormError(error?.code === 'P0001' ? 'quoteChanged' : 'saveError')
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  return (
    <section className="section quote-section" id="quote" data-chapter="quote" aria-labelledby="quote-title">
      <div className="shell">
        <div className="chapter-photo-intro quote-photo-intro">
          <ChapterPrint to="quote" />
          <SectionHeading id="quote-title" motif="sindoor" kicker={t.quoteKicker} title={t.quoteTitle} accent={t.quoteAccent}>{t.quoteIntro}</SectionHeading>
        </div>
        <div className="quote-layout">
          <div className="quote-options">
            <fieldset className="quote-panel" aria-labelledby="event-details-title" disabled={pending || Boolean(saved)}>
              <h3 id="event-details-title">{t.eventDetails}</h3>
              <div className="quote-fields">
                <label className="field"><span>{t.eventType}</span>
                  <select value={eventType} onChange={(event) => setEventType(event.target.value)}>
                    {eventTypes.map((type) => <option value={type} key={type}>{t[type]}</option>)}
                  </select>
                </label>
                <label className="field"><span>{t.eventDays}</span>
                  <input type="number" min="1" max={limits.days} step="1" required value={days} onChange={(event) => setDays(event.target.value)} />
                </label>
                <label className="field"><span>{t.guests}</span>
                  <input type="number" min="1" max={limits.guests} step="1" required value={guests} onChange={(event) => setGuests(event.target.value)} />
                </label>
              </div>
            </fieldset>
            <fieldset className="quote-panel" aria-labelledby="choose-services-title" disabled={pending || Boolean(saved)}>
              <h3 id="choose-services-title">{t.chooseServices}</h3>
              <div className="quote-groups">
                {pillars.map((pillar) => {
                  const items = services.filter((service) => service.pillar === pillar.id)
                  if (!items.length) return null
                  const open = openPillars.includes(pillar.id)
                  const activeCount = items.filter((item) => selected.includes(item.id)).length
                  return <div className="quote-group" key={pillar.id}>
                    <h4><button type="button" className="quote-group-toggle" aria-expanded={open} aria-controls={`options-${pillar.id}`} onClick={() => togglePillar(pillar.id)}>
                      <span>{localize(pillar, 'title', lang)}</span>
                      {activeCount > 0 && <small>{count.format(activeCount)} {t.selected}</small>}
                      <ChevronDown size={18} aria-hidden="true" />
                    </button></h4>
                    <div id={`options-${pillar.id}`} hidden={!open}>
                      {items.map((service) => (
                        <label className="service-option" key={service.id}>
                          <input type="checkbox" checked={selected.includes(service.id)} onChange={() => toggleService(service.id)} />
                          <span>{localize(service, 'title', lang)}</span>
                          <small>{formatRange({ min: service.price_min, max: service.price_max }, locale)}<br />{t[service.pricing_unit]}</small>
                        </label>
                      ))}
                    </div>
                  </div>
                })}
                {services.length === 0 && <p className="empty-state">{t.noServices}</p>}
              </div>
            </fieldset>
          </div>
          <aside className="quote-summary" aria-label={t.estimate}>
            {saved ? <SavedRequest lead={saved} settings={settings} onReset={() => setSaved(null)} /> : <>
              <p className="eyebrow">{t.estimate}</p>
              <div aria-live="polite" aria-atomic="true">
                {estimate ? <p className="quote-value">{formatRange(estimate, locale)}</p> : <p className="quote-prompt">{validDetails ? t.pickService : t.quantityInvalid}</p>}
              </div>
              <p className="estimate-note">{t.estimateNote}</p>
              {!liveCatalog && <p className="estimate-note">{t.samplePrices}</p>}
              {requestType ? (
                <form className="request-form" onSubmit={submit}>
                  <fieldset disabled={pending}>
                    <legend>{requestType === 'quote' ? t.yourDetails : t.custom}</legend>
                    <label className="field"><span>{t.name}</span><input name="name" autoComplete="name" maxLength={120} required pattern=".*\S.*" autoFocus /></label>
                    <label className="field"><span>{t.email}</span><input type="email" name="email" autoComplete="email" maxLength={254} /></label>
                    <label className="field"><span>{t.phone}</span><input type="tel" name="phone" autoComplete="tel" maxLength={32} /></label>
                    <label className="field"><span>{requestType === 'call' ? t.idea : t.notes} <small>({t.optional})</small></span><textarea name="notes" rows={3} maxLength={1500} /></label>
                    <p className="estimate-note">{t.contactNotice}</p>
                    {formError && <p className="form-error" role="alert">{t[formError]}</p>}
                    <button className="button button-primary w-full" type="submit" disabled={!supabase || !validDetails || (requestType === 'quote' && !canQuote)}>{pending ? t.sending : t.submit}</button>
                    <button className="text-link" type="button" onClick={() => begin(null)}>{t.back}</button>
                  </fieldset>
                </form>
              ) : (
                <div className="quote-buttons">
                  <button type="button" className="button button-primary" disabled={!canQuote || !liveCatalog} onClick={() => begin('quote')}>{t.requestQuote}</button>
                  <button type="button" className="button button-outline" disabled={!validDetails} onClick={() => begin('call')}>{t.custom}</button>
                </div>
              )}
              {!supabase && <p className="estimate-note">{t.offline}</p>}
            </>}
          </aside>
        </div>
        <PrintDeparture to="contact" />
      </div>
    </section>
  )
}
