import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useLang } from './context/LangContext'
import { defaultSettings, demoGallery, demoServices } from './data/catalog'
import { localize } from './data/translations'
import { instagramLink, whatsappLink } from './lib/quote'
import { supabase } from './lib/supabase'
import { Alpona } from './components/Alpona'
import { albumPrints, ChapterPrint } from './components/AlbumPrints'
import AlbumSpread from './components/AlbumSpread'
import Navbar, { Brand } from './components/Navbar'
import SmoothScroll from './components/SmoothScroll'
import Hero from './components/Hero'
import HeritageSection from './components/HeritageSection'
import ServicesSection from './components/ServicesSection'
import GallerySection from './components/GallerySection'
import QuoteBuilder from './components/QuoteBuilder'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const defaultCatalog = { services: demoServices, gallery: demoGallery, settings: defaultSettings, live: false }

function useCatalog() {
  const [catalog, setCatalog] = useState(defaultCatalog)
  useEffect(() => {
    if (!supabase) return
    const request = new AbortController()
    async function loadCatalog() {
      try {
        const [services, gallery, settings] = await Promise.all([
          supabase.from('services').select('*').eq('active', true).order('sort_order').order('id').abortSignal(request.signal),
          supabase.from('gallery_items').select('*').eq('published', true).order('sort_order').order('id').abortSignal(request.signal),
          supabase.from('site_settings').select('*').eq('id', 1).abortSignal(request.signal).maybeSingle(),
        ])
        if (!request.signal.aborted) {
          setCatalog({
            services: services.data ?? demoServices, gallery: gallery.data ?? demoGallery,
            settings: settings.data ?? defaultSettings, live: !services.error,
          })
        }
      } catch {
        // The bundled catalog remains available while the backend is unreachable.
      }
    }
    void loadCatalog()
    return () => request.abort()
  }, [])
  return catalog
}

function Footer({ settings }) {
  const { lang, t, locale } = useLang()
  const whatsapp = whatsappLink(settings.whatsapp_number)
  const instagram = instagramLink(settings.instagram_handle)
  const phone = settings.phone?.replace(/[^+\d]/g, '')
  const location = localize(settings, 'location', lang)
  const year = new Intl.NumberFormat(locale, { useGrouping: false }).format(new Date().getFullYear())
  return (
    <footer id="contact" className="site-footer" data-chapter="contact">
      <div className="shell">
        <div className="footer-main">
          <ChapterPrint to="contact" />
          <div>
            <p className="eyebrow"><Alpona />{t.contact}</p>
            <h2 data-chapter-enter>{t.contactTitle} <em>{t.contactAccent}</em></h2>
            <p data-chapter-detail>{t.contactCopy}</p>
          </div>
          <div className="footer-actions">
            <a className="button button-light" href="#quote">{t.heroPrimary}</a>
            {location && <p><MapPin size={17} aria-hidden="true" />{location}</p>}
            {settings.email && <a href={`mailto:${encodeURIComponent(settings.email).replace('%40', '@')}`}><Mail size={17} aria-hidden="true" />{settings.email}</a>}
            {phone && <a href={`tel:${phone}`}><Phone size={17} aria-hidden="true" />{settings.phone}</a>}
            {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} aria-hidden="true" />{t.whatsapp}</a>}
            {instagram && <a href={instagram} target="_blank" rel="noreferrer"><Instagram size={17} aria-hidden="true" />{t.instagram}</a>}
          </div>
        </div>
        <div className="footer-bottom"><Brand /><p>© {year} {t.brand}</p><Link to="/admin">{t.admin}</Link></div>
      </div>
    </footer>
  )
}

function Home() {
  const catalog = useCatalog()
  const [openPillars, setOpenPillars] = useState(['cinema'])
  return (
    <SmoothScroll catalog={catalog}>
      <div id="top" />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />
        <HeritageSection />
        <ServicesSection services={catalog.services} onChoose={(id) => setOpenPillars([id])} />
        <GallerySection items={catalog.gallery} />
        <QuoteBuilder services={catalog.services} liveCatalog={catalog.live} settings={catalog.settings} openPillars={openPillars}
          togglePillar={(id) => setOpenPillars((open) => open.includes(id) ? open.filter((value) => value !== id) : [...open, id])} />
        <AlbumSpread tone="indigo" center={albumPrints.quote} left={albumPrints.contact} right={albumPrints.heritage} to="contact" />
      </main>
      <Footer settings={catalog.settings} />
    </SmoothScroll>
  )
}

export default function App() {
  const { t } = useLang()
  return (
    <Routes>
      <Route path="/admin" element={<Suspense fallback={<p className="shell route-loading" role="status">{t.loading}</p>}><AdminDashboard /></Suspense>} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
