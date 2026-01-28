import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Link, NavLink, Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom'
import Welcome from './Welcome'
import { translations as initialTranslations } from './translations'
import './App.css'

const ThankYou = lazy(() => import('./ThankYou'));
const Terms = lazy(() => import('./Terms'));
const Admin = lazy(() => import('./Admin'));
const NotFound = lazy(() => import('./NotFound'));

// Componente auxiliar para Skeleton Loading
const ImageWithSkeleton = ({ src, alt, className, ...props }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <>
      {!isLoaded && <div className="skeleton"></div>}
      <img
        src={src}
        alt={alt}
        className={className}
        style={{ opacity: isLoaded ? 1 : 0, transition: 'opacity 0.5s ease' }}
        onLoad={() => setIsLoaded(true)}
        loading="lazy"
        decoding="async"
        {...props}
      />
    </>
  );
};

// --- Componente Banner de Cookies (GDPR) ---
const CookieBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Verificar si ya se dio consentimiento
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="cookie-banner fade-in">
      <div className="cookie-content">
        <p>
          🍪 We use cookies to ensure you get the best experience on our website. 
          <Link to="/terms" style={{ color: '#cbd5e1', marginLeft: '5px', textDecoration: 'underline' }}>Learn more</Link>
        </p>
      </div>
      <div className="cookie-buttons">
        <button onClick={handleAccept} className="btn-primary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem', boxShadow: 'none' }}>
          Accept
        </button>
      </div>
    </div>
  );
};

// --- Componente Scroll To Top ---
const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <button 
      className={`scroll-to-top ${isVisible ? 'visible' : ''}`} 
      onClick={scrollToTop}
      aria-label="Scroll to top"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 15l-6-6-6 6"/>
      </svg>
    </button>
  );
};

// --- Componente de Layout Principal (Header y Footer) ---
// Extraído fuera de App para evitar re-renderizados innecesarios y permitir la animación de entrada única
const Layout = ({ t, language, setLanguage, activeSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const hamburgerRef = useRef(null);

  // Detectar scroll para cambiar el estilo del header
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  // Actualizar Favicon dinámicamente al cargar
  useEffect(() => {
    const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
    link.type = 'image/png';
    link.rel = 'shortcut icon';
    link.href = '/img/favicon.png';
    document.getElementsByTagName('head')[0].appendChild(link);
  }, []);

  // --- Google Analytics (Inyección Automática) ---
  useEffect(() => {
    const gaId = t.analytics?.googleAnalyticsId;
    
    // Solo inyectar si hay un ID y no se ha cargado antes
    if (gaId && !window.gtag) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      function gtag(){window.dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', gaId);
      window.gtag = gtag; // Marca global para evitar recargas
    }
  }, [t.analytics?.googleAnalyticsId]);

  // --- SEO: Meta Tags Dinámicos ---
  useEffect(() => {
    // 1. Título de la pestaña
    document.title = t.meta?.title || "AMG Cleaning";
    
    // 2. Descripción (Meta Description)
    let metaDesc = document.querySelector("meta[name='description']");
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = t.meta?.description || "";

    // 3. Palabras Clave (Keywords)
    let metaKeywords = document.querySelector("meta[name='keywords']");
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = "keywords";
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = t.meta?.keywords || "";

    // 4. Idioma del HTML (Importante para SEO local)
    document.documentElement.lang = language === 'en' ? 'en-US' : 'es';
  }, [t.meta, language]);

  // --- SEO: Datos Estructurados (Schema.org LocalBusiness) ---
  // Esto ayuda a Google a entender que eres un negocio físico en USA
  useEffect(() => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "AMG Cleaning",
      "image": window.location.origin + (t.hero.logoUrl || "/img/logo.png"),
      "telephone": t.businessInfo?.phone || "+1 (555) 123-4567",
      "email": t.businessInfo?.email || "contact@amgcleaning.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": t.businessInfo?.address || "123 Main St",
        "addressLocality": t.businessInfo?.city || "Miami",
        "addressRegion": t.businessInfo?.state || "FL",
        "postalCode": t.businessInfo?.zip || "33101",
        "addressCountry": t.businessInfo?.country || "US"
      },
      "priceRange": "$$",
      "url": window.location.origin
    };

    let script = document.getElementById('seo-schema');
    if (!script) {
      script = document.createElement('script');
      script.id = 'seo-schema';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }, [t.businessInfo, t.hero.logoUrl]);

  return (
    <div className="app-container fade-in-page">
      <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
        <Link to="/home" className="logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          {t.hero.logoUrl ? (
            <img src={t.hero.logoUrl} alt="Logo" className="logo-img" width="100" height="100" fetchPriority="high" />
          ) : (
            <>
              <svg className="logo-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="url(#paint0_linear)" stroke="#1e40af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                  <linearGradient id="paint0_linear" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#1e40af"/>
                    <stop offset="1" stopColor="#0984e3"/>
                  </linearGradient>
                </defs>
              </svg>
              AMG Cleaning
            </>
          )}
        </Link>

        <button className="hamburger" ref={hamburgerRef} onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Menu">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isMenuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
          </svg>
        </button>

        <nav className={`nav-links ${isMenuOpen ? 'open' : ''}`} ref={menuRef}>
          <NavLink to="/home" className={({isActive}) => isActive ? 'active' : ''} end onClick={() => setIsMenuOpen(false)}>{t.nav.home}</NavLink>
          <NavLink to="/services" className={({isActive}) => isActive ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>{t.nav.services}</NavLink>
          <NavLink to="/about" className={({isActive}) => isActive ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>{t.nav.about}</NavLink>
          <NavLink to="/contact" className="btn-header-cta" onClick={() => setIsMenuOpen(false)}>{t.contact.title}</NavLink>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="language-select">
            <option value="es">🇪🇸 ES</option>
            <option value="en">🇺🇸 EN</option>
          </select>
        </nav>
      </header>

      <Outlet />

      <footer className="footer-cta">
        <h2>{t.footer}</h2>
      </footer>

      <footer className="main-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>AMG Cleaning</h3>
            <p>{t.hero.subtitle}</p>
          </div>
          <div className="footer-links-col">
            <h4>Menu</h4>
            <ul className="footer-links-list">
              <li><a href="#services">{t.nav.services}</a></li>
              <li><a href="#reviews">{t.nav.reviews}</a></li>
              <li><a href="#about">{t.nav.about}</a></li>
              <li><a href="#contact">{t.contact.title}</a></li>
            </ul>
          </div>
          <div className="footer-links-col">
            <h4>{t.contact.title}</h4>
            <ul className="footer-links-list">
              <li>📧 {t.businessInfo?.email || "contact@amgcleaning.com"}</li>
              <li>📞 {t.businessInfo?.phone || "+1 (555) 123-4567"}</li>
              <li>📍 {t.businessInfo?.city || "City"}, {t.businessInfo?.state || "State"}</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom-bar">
          <p className="copyright">&copy; {new Date().getFullYear()} AMG Cleaning. Todos los derechos reservados.</p>
          <div className="footer-socials">
            <a href="#" className="footer-social-link" aria-label="Facebook"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></a>
            <a href="#" className="footer-social-link" aria-label="Instagram"><svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
          </div>
        </div>
      </footer>

      {/* Elementos Flotantes */}
      <CookieBanner />
      <ScrollToTop />
    </div>
  );
};

function App() {
  const [activeSection, setActiveSection] = useState('');
  const [activeIndex, setActiveIndex] = useState(null);
  const [userReviews, setUserReviews] = useState([]); // Reseñas agregadas por el usuario
  const [showReviewForm, setShowReviewForm] = useState(false); // Mostrar/ocultar formulario
  const [newReview, setNewReview] = useState({ name: '', text: '', rating: 5 }); // Datos del formulario
  const [visibleReviewsCount, setVisibleReviewsCount] = useState(4); // Límite inicial de reseñas visibles
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialLanguage = () => {
    // 1. Prioridad: el idioma guardado en localStorage.
    const savedLanguage = localStorage.getItem('appLanguage');
    if (savedLanguage && initialTranslations[savedLanguage]) {
      return savedLanguage;
    }
    // 2. Si no hay nada guardado, detectar el idioma del navegador.
    const browserLanguage = navigator.language.split('-')[0]; // 'en-US' -> 'en'
    if (initialTranslations[browserLanguage]) {
      return browserLanguage;
    }
    // 3. Como última opción, usar español.
    return 'es';
  };

  const [language, setLanguage] = useState(getInitialLanguage);
  const [translations, setTranslations] = useState(initialTranslations);
  // Cache para evitar parpadeos y re-fetching innecesario
  const [fetchedLanguages, setFetchedLanguages] = useState(new Set());
  const t = translations[language].app;

  // Detectar acceso al panel de admin vía URL (ej: #admin)
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        navigate('/admin');
      }
    };

    handleHashChange(); // Verificar al cargar
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Observador para resaltar la sección activa en el nav
  useEffect(() => {
    // Solo ejecutar el observador en la vista principal
    if (location.pathname !== '/home') {
      setActiveSection('');
      return;
    }

    const sections = document.querySelectorAll('section[id]');
    
    const observerOptions = {
      root: null, // viewport
      rootMargin: '-40% 0px -60% 0px', // Se activa cuando la sección está en el 40%-60% vertical de la pantalla
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));

    return () => sections.forEach(section => observer.unobserve(section));
  }, [location.pathname, t]); // Volver a ejecutar si la ruta o el idioma cambian

  // Función optimizada para cambiar idioma: Carga datos ANTES de cambiar el estado visual
  const handleLanguageChange = async (newLang) => {
    if (newLang === language) return;

    // Si no hemos traído los datos de este idioma aún, intentamos cargarlos primero
    if (!fetchedLanguages.has(newLang)) {
      try {
        const response = await fetch(`/api/content/${newLang}`);
        if (response.ok) {
          const data = await response.json();
          setTranslations(prev => ({
            ...prev,
            [newLang]: { ...prev[newLang], ...data }
          }));
          setFetchedLanguages(prev => new Set(prev).add(newLang));
        }
      } catch (error) {
        console.log("Usando traducciones locales (Backend no disponible)");
      }
    }
    // Cambiamos el idioma visualmente una vez que los datos (si los hubo) están listos
    setLanguage(newLang);
  };

  // Cargar datos del idioma inicial al montar
  useEffect(() => {
    const loadInitialLanguage = async () => {
      if (fetchedLanguages.has(language)) return;
      try {
        const response = await fetch(`/api/content/${language}`);
        if (response.ok) {
          const data = await response.json();
          setTranslations(prev => ({
            ...prev,
            [language]: {
              ...prev[language], // Mantiene campos que no vengan del backend por seguridad
              ...data // Sobrescribe con lo que viene de la base de datos
            }
          }));
          setFetchedLanguages(prev => new Set(prev).add(language));
        }
      } catch (error) {
        console.log("Usando traducciones locales para inicio");
      }
    };
    loadInitialLanguage();
  }, []); // Solo al montar

  // Combinar reseñas originales con las del usuario
  const allReviews = useMemo(() => [...t.reviews.items, ...userReviews], [t.reviews.items, userReviews]);

  // Guardar el idioma en localStorage cada vez que cambie
  useEffect(() => {
    localStorage.setItem('appLanguage', language);
  }, [language]);

  // Estado para el formulario de contacto
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [formStatus, setFormStatus] = useState(null); // null, 'submitting', 'success', 'error'

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  // Datos para Clientes (Usando traducciones)
  const customerFaqs = [
    { question: t.faq.items[0].q, answer: t.faq.items[0].a },
    { question: t.faq.items[1].q, answer: t.faq.items[1].a },
    { question: t.faq.items[2].q, answer: t.faq.items[2].a }
  ];

  // Datos de Servicios
  // Mapeamos dinámicamente todos los servicios disponibles en las traducciones
  const serviceIcons = ["🧹", "🧽", "📦", "🚗", "🚪", "✨"];
  const services = t.services.items.map((item, index) => ({
    icon: serviceIcons[index] || "✨", // Usa un icono por defecto si hay más servicios que iconos
    title: item.title,
    description: item.desc
  }));

  // Datos de Valores
  const values = [
    { icon: "🤝", title: t.about.values[0].title, description: t.about.values[0].desc },
    { icon: "✨", title: t.about.values[1].title, description: t.about.values[1].desc },
    { icon: "🛡️", title: t.about.values[2].title, description: t.about.values[2].desc }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Validación para teléfono: solo permite números
    if (name === 'phone' && !/^\d*$/.test(value)) {
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();

    if (newReview.text.trim().length < 10) {
      alert(t.leaveReview.errorShort);
      return;
    }

    // Enviar reseña al backend
    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newReview,
        author: newReview.name,
        type: "Nuevo Cliente"
      })
    })
    .then(res => {
      if (res.ok) {
        // Si se guardó bien, actualizar la lista local
        const reviewToAdd = { ...newReview, author: newReview.name, type: "Nuevo Cliente" };
        setUserReviews([...userReviews, reviewToAdd]);
        setNewReview({ name: '', text: '', rating: 5 });
        setShowReviewForm(false);
        alert("¡Gracias! Tu reseña se ha guardado.");
      } else {
        alert("Hubo un error al guardar tu reseña.");
      }
    })
    .catch(err => console.error("Error enviando reseña:", err));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('submitting');

    // Enviar datos al backend local
    const endpoint = "/api/contact";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setFormStatus('success');
        setFormData({ name: '', email: '', phone: '', message: '' });
        navigate('/thank-you');
      } else {
        setFormStatus('error');
      }
    } catch (error) {
      console.error("Error al conectar con el servidor (Backend caído o puerto incorrecto):", error);
      setFormStatus('error');
    }
  };

  // --- Definición de las Rutas ---
  return (
    <Routes>
      {/* Ruta de Bienvenida en la raíz (Entrada del sitio) */}
      <Route path="/" element={<Welcome onCustomer={() => navigate('/home')} onTerms={() => navigate('/terms')} language={language} setLanguage={handleLanguageChange} translationsData={translations} />} />

      {/* Rutas principales con Header y Footer */}
      <Route element={<Layout t={t} language={language} setLanguage={handleLanguageChange} activeSection={activeSection} />}>
        <Route path="home" element={
          <>
            <main className="hero">
              <div className="hero-content">
                <h1>{t.hero.title.split('\n').map((line, i) => <React.Fragment key={i}>{line}<br /></React.Fragment>)}</h1>
                <ul className="hero-benefits">
                  {t.hero.benefits.map((benefit, i) => <li key={i}>{benefit}</li>)}
                </ul>
                <div className="booking-card">
                  <h2>{t.hero.booking}</h2>
                  <div className="booking-form">
                    <Link to="/contact" className="btn-primary" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>{t.hero.quote}</Link>
                  </div>
                </div>
              </div>
            </main>
            <section className="how-it-works">
              <h2>{t.howItWorks.title}</h2>
              <p className="section-subtitle">{t.howItWorks.subtitle}</p>
              <div className="steps-grid">
                {t.howItWorks.steps.map((step, index) => (
                  <div key={index} className="step-item fade-in">
                    <div className="step-number">{index + 1}</div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECCIÓN NUEVA: Por qué elegirnos (Features) */}
            <section className="features-section">
              <h2>{t.features.title}</h2>
              <div className="features-grid">
                {t.features.items.map((item, index) => (
                  <div key={index} className="feature-card fade-in" style={{ animationDelay: `${index * 0.2}s` }}>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="reviews" className="testimonial-section">
              <h2>{t.reviews.title}</h2>
              
              {allReviews.length > 0 && (
                <div className="reviews-grid">
                    {allReviews.slice(0, visibleReviewsCount).map((review, index) => (
                      <div 
                        className="testimonial-card fade-in" 
                        key={index} 
                        style={{ animationDelay: `${(index % 4) * 0.1}s` }}
                      >
                        <div className="testimonial-body">
                          <div className="quote-symbol">❝</div>
                          <p className="testimonial-text">{review.text}</p>
                          <div className="stars">{'★'.repeat(review.rating)}</div>
                        </div>
                        <div className="testimonial-footer">
                          <div className="avatar-circle">{review.author.charAt(0).toUpperCase()}</div>
                          <div className="testimonial-author">
                            <span className="author-name">{review.author}</span>
                            <span className="author-type">{review.type}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {visibleReviewsCount < allReviews.length && (
                <div style={{ marginTop: '2rem' }}>
                  <button className="btn-outline" onClick={() => setVisibleReviewsCount(prev => prev + 4)}>
                    {t.reviews.viewMore}
                  </button>
                </div>
              )}

              <div style={{ marginTop: '2rem' }}>
                {!showReviewForm ? (
                  <button className="btn-outline" onClick={() => setShowReviewForm(true)}>
                    {t.leaveReview.button}
                  </button>
                ) : (
                  <div className="review-form-container fade-in">
                    <h3>{t.leaveReview.title}</h3>
                    <form onSubmit={handleReviewSubmit} className="contact-form" style={{ marginTop: '1rem' }}>
                      <div className="star-rating-selector">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span 
                            key={star} 
                            className={star <= newReview.rating ? 'filled' : ''}
                            onClick={() => setNewReview({ ...newReview, rating: star })}
                          >★</span>
                        ))}
                      </div>
                      <input type="text" placeholder={t.leaveReview.name} className="input-field" value={newReview.name} onChange={(e) => setNewReview({...newReview, name: e.target.value})} required />
                      <textarea placeholder={t.leaveReview.review} className="input-field textarea-field" rows="3" value={newReview.text} onChange={(e) => setNewReview({...newReview, text: e.target.value})} required></textarea>
                      <button type="submit" className="btn-primary">{t.leaveReview.submit}</button>
                      <button type="button" className="btn-outline" style={{ marginTop: '0.5rem', border: 'none' }} onClick={() => setShowReviewForm(false)}>Cancelar</button>
                    </form>
                  </div>
                )}
              </div>
            </section>
          </>
        } />
        <Route path="services" element={
          <main>
            <section className="services-section">
              <h2>{t.services.title}</h2>
              <p className="section-subtitle">{t.services.subtitle}</p>
              <div className="services-grid">
                {services.map((service, index) => (
                  <div key={index} className="service-card">
                    <span className="service-icon">{service.icon}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                  </div>
                ))}
              </div>
              
              {/* SECCIÓN NUEVA: Banner CTA al final de servicios */}
              <div className="cta-banner-section fade-in">
                <div className="cta-content">
                  <h2>{language === 'es' ? '¿Listo para ver la diferencia?' : 'Ready to see the difference?'}</h2>
                  <p>{language === 'es' ? 'Agenda tu limpieza hoy y recupera tu tiempo libre.' : 'Book your cleaning today and reclaim your free time.'}</p>
                  <Link to="/contact" className="btn-primary" style={{marginTop: '1.5rem', display: 'inline-block', textDecoration: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.2)'}}>
                    {t.hero.quote}
                  </Link>
                </div>
              </div>
            </section>
          </main>
        } />
        <Route path="about" element={
          <main>
            <section className="about-section">
              <h2>{t.about.title}</h2>
              <p className="section-subtitle">{t.about.subtitle}</p>
              <p className="about-description">{t.about.description}</p>

              {/* SECCIÓN NUEVA: Estadísticas */}
              <div className="stats-container fade-in">
                <div className="stat-item">
                  <span className="stat-number">500+</span>
                  <span className="stat-label">{language === 'es' ? 'Casas Limpias' : 'Homes Cleaned'}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">100%</span>
                  <span className="stat-label">{language === 'es' ? 'Garantizado' : 'Guaranteed'}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">5★</span>
                  <span className="stat-label">{language === 'es' ? 'Calificación' : 'Rating'}</span>
                </div>
              </div>

              <h3 style={{ marginTop: '3rem', marginBottom: '2rem', color: '#2d3436' }}>{t.about.valuesTitle}</h3>
              <div className="values-grid">
                {values.map((value, index) => (
                  <div key={index} className="value-card fade-in" style={{ animationDelay: `${index * 0.2}s` }}>
                    <div className="value-icon">{value.icon}</div>
                    <h4>{value.title}</h4>
                    <p>{value.description}</p>
                  </div>
                ))}
              </div>
              <h3 style={{ marginTop: '3rem', marginBottom: '2rem', color: '#2d3436' }}>{t.about.teamTitle}</h3>
              <div className="team-grid">
                {t.about.team.map((member, index) => (
                  <div key={index} className="team-card">
                    {member.image ? (
                      <div className="team-avatar-container">
                        <ImageWithSkeleton src={member.image} alt={member.name} className="team-avatar-img" loading="lazy" width="80" height="80" />
                      </div>
                    ) : (
                      <div className="team-avatar">{member.name.charAt(0)}</div>
                    )}
                    <h4 className="team-name">{member.name}</h4>
                    <p className="team-role">{member.role}</p>
                  </div>
                ))}
              </div>
            </section>
          </main>
        } />
        <Route path="contact" element={
          <main>
            <section className="contact-section">
              <h2>{t.contact.title}</h2>
              <p className="section-subtitle">{t.contact.subtitle}</p>
              <form className="contact-form" onSubmit={handleSubmit}>
                <input type="text" name="name" placeholder={t.contact.name} className="input-field" value={formData.name} onChange={handleInputChange} required />
                <input type="email" name="email" placeholder={t.contact.email} className="input-field" value={formData.email} onChange={handleInputChange} required />
                <input type="tel" name="phone" placeholder={t.contact.phone} className="input-field" value={formData.phone} onChange={handleInputChange} required />
                <textarea name="message" placeholder={t.contact.message} className="input-field textarea-field" rows="4" value={formData.message} onChange={handleInputChange} required></textarea>
                <button type="submit" className="btn-primary" disabled={formStatus === 'submitting'}>
                  {formStatus === 'submitting' ? t.contact.sending : t.contact.submit}
                </button>
                {formStatus === 'success' && <p style={{ color: '#1e40af', marginTop: '1rem', fontWeight: 'bold' }}>{t.contact.success}</p>}
                {formStatus === 'error' && <p style={{ color: '#d63031', marginTop: '1rem' }}>{t.contact.error}</p>}
              </form>
            </section>
            <section className="faq-section">
              <h2>{t.faq.title}</h2>
              <div className="faq-list">
                {customerFaqs.map((faq, index) => (
                  <div key={index} className={`faq-item ${activeIndex === index ? 'active' : ''}`} onClick={() => toggleFAQ(index)}>
                    <div className="faq-question">{faq.question}<span className="faq-icon">+</span></div>
                    <div className="faq-answer-wrapper"><div className="faq-answer">{faq.answer}</div></div>
                  </div>
                ))}
              </div>
            </section>
          </main>
        } />
      </Route>

      {/* Rutas que no usan el Layout principal */}
      <Route path="/thank-you" element={
        <Suspense fallback={<div className="loading-screen">Cargando...</div>}>
          <ThankYou onHome={() => { navigate('/home'); setFormStatus(null); }} language={language} />
        </Suspense>
      } />
      <Route path="/terms" element={
        <Suspense fallback={<div className="loading-screen">Cargando...</div>}>
          <Terms onBack={() => navigate(-1)} language={language} />
        </Suspense>
      } />
      <Route path="/admin" element={
        <Suspense fallback={<div className="loading-screen">Cargando...</div>}>
          <Admin onBack={() => navigate('/')} initialTranslations={initialTranslations} />
        </Suspense>
      } />

      {/* Ruta comodín: Si la URL no existe, mostrar 404 */}
      <Route path="*" element={
        <Suspense fallback={<div className="loading-screen">Cargando...</div>}>
          <NotFound />
        </Suspense>
      } />
    </Routes>
  );
}

const Root = () => (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

export default Root;
