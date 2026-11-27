import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useLang } from '../context/LangContext'
import { Alpona } from './Alpona'

const links = [['services', 'services'], ['gallery', 'gallery'], ['quote', 'quote'], ['contact', 'contact']]

export function Brand({ href = '#top' }) {
  const { t } = useLang()
  return <a href={href} className="brand"><Alpona /><span><strong>{t.brand}</strong><small>{t.credit}</small></span></a>
}

export function LanguageSwitch() {
  const { lang, setLang, t } = useLang()
  return (
    <div className="language" role="group" aria-label={t.language}>
      <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
      <span aria-hidden="true">|</span>
      <button type="button" lang="bn" aria-pressed={lang === 'bn'} onClick={() => setLang('bn')}>বাংলা</button>
    </div>
  )
}

export default function Navbar() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const closeMenu = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        document.getElementById('menu-button')?.focus()
      }
    }
    window.addEventListener('keydown', closeMenu)
    return () => window.removeEventListener('keydown', closeMenu)
  }, [open])

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">{t.skip}</a>
      <div className="shell header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label={t.home}>
          {links.map(([id, label]) => <a key={id} href={`#${id}`}>{t[label]}</a>)}
        </nav>
        <div className="header-actions">
          <LanguageSwitch />
          <a className="button button-primary header-cta" href="#quote">{t.heroPrimary}</a>
          <button type="button" id="menu-button" className="icon-button menu-toggle" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav shell" aria-label={t.home} hidden={!open}>
        {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{t[label]}</a>)}
      </nav>
    </header>
  )
}
