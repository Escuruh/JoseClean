import React from 'react'
import { translations } from './translations'
import './App.css'

function ThankYou({ onHome, language }) {
  const t = translations[language].thankYou;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">AMG Cleaning</div>
      </header>

      <main className="hero">
        <div className="hero-content">
          <h1>{t.title}</h1>
          <p className="hero-subtitle">{t.subtitle}</p>
          
          <div style={{ marginTop: '2rem' }}>
            <button className="btn-primary" onClick={onHome}>
              {t.back}
            </button>
          </div>
        </div>
      </main>

      <footer className="footer-cta">
        <p>&copy; 2024 AMG Cleaning. Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}

export default ThankYou