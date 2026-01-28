import React from 'react'
import { translations } from './translations'
import './App.css'

function Terms({ onBack, language }) {
  const t = translations[language].termsPage;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">AMG Cleaning</div>
        <button className="btn-outline" onClick={onBack}>{t.back}</button>
      </header>

      <main className="hero" style={{ background: 'white', alignItems: 'flex-start', textAlign: 'left', padding: '4rem 2rem' }}>
        <div className="hero-content" style={{ maxWidth: '800px', margin: '0 auto', color: '#333' }}>
          <h1 style={{ color: '#2d3436', marginBottom: '2rem' }}>{t.title}</h1>
          <div style={{ lineHeight: '1.8', whiteSpace: 'pre-line' }}>
            {t.content}
          </div>
        </div>
      </main>

      <footer className="main-footer">
        <p>&copy; {new Date().getFullYear()} AMG Cleaning. Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}

export default Terms