import React, { useState, useEffect, useRef } from 'react'
import './App.css'
import bannerVideo from './banner.mp4'

function Welcome({ onCustomer, language, setLanguage, onTerms, translationsData }) {
  // Usamos los datos pasados por props
  // Protección contra fallos: si el idioma no carga, usa español por defecto
  const t = (translationsData[language] || translationsData['es']).welcome;
  const app_t = (translationsData[language] || translationsData['es']).app;
  const nav = app_t.nav;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const hamburgerRef = useRef(null);
  const videoRef = useRef(null); // Referencia para el video

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMenuOpen && menuRef.current && !menuRef.current.contains(event.target) && hamburgerRef.current && !hamburgerRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          // Efecto Parallax: Mueve el video a la mitad de la velocidad del scroll
          if (videoRef.current) {
            videoRef.current.style.transform = `translateY(${window.scrollY * 0.5}px) scale(1.1)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="app-container">
      <header className={`header welcome-header ${isScrolled ? 'scrolled' : ''}`}>
        <a href="/" className="logo">
          {app_t.hero.logoUrl ? (
            <img src={app_t.hero.logoUrl} alt="Logo" className="logo-img" fetchPriority="high" />
          ) : (
            'AMG Cleaning'
          )}
        </a>

        {/* Botón Hamburguesa */}
        <button className="hamburger" ref={hamburgerRef} onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Menu">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isMenuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M3 12h18M3 6h18M3 18h18" />
            )}
          </svg>
        </button>

        <nav className={`nav-links ${isMenuOpen ? 'open' : ''}`} ref={menuRef}>
          <a href="#services" onClick={() => { onCustomer(); setIsMenuOpen(false); }}>{nav.services}</a>
          <a href="#about" onClick={() => { onCustomer(); setIsMenuOpen(false); }}>{nav.about}</a>
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className="language-select"
          >
            <option value="es">🇪🇸 ES</option>
            <option value="en">🇺🇸 EN</option>
          </select>
        </nav>
      </header>

      <main className="hero welcome-hero">
        {/* Video de fondo */}
        <video ref={videoRef} autoPlay loop muted playsInline className="video-background">
          <source src={bannerVideo} type="video/mp4" />
        </video>
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <h1 className="fade-in" style={{ animationDelay: '0.2s' }}>{t.title}</h1>
          <p className="hero-subtitle fade-in" style={{ animationDelay: '0.4s' }}>{t.subtitle}</p>
          
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={onCustomer} >
              {t.cta}
            </button>
          </div>
        </div>
      </main>

      <footer className="main-footer">
        <div className="social-icons">
          {/* Facebook */}
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Facebook">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
            </svg>
          </a>
          
          {/* Instagram */}
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Instagram">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
          </a>
        </div>
        <div className="footer-legal">
          <a href="#terms" onClick={(e) => { e.preventDefault(); onTerms(); }}>{t.terms}</a>
          <span className="separator">•</span>
          <a href="#privacy" onClick={(e) => { e.preventDefault(); /* Aquí podrías agregar onPrivacy */ }}>{t.privacy}</a>
        </div>
        <p className="copyright">&copy; {new Date().getFullYear()} AMG Cleaning. Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}

export default Welcome