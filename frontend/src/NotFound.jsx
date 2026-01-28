import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      textAlign: 'center',
      padding: '2rem',
      backgroundColor: '#f8fafc',
      fontFamily: "'Poppins', sans-serif"
    }}>
      <h1 style={{ 
        fontSize: '8rem', 
        fontWeight: '900', 
        margin: '0', 
        background: 'linear-gradient(135deg, #1e40af 0%, #0984e3 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        lineHeight: '1'
      }}>404</h1>
      <h2 style={{ fontSize: '2rem', margin: '1rem 0', color: '#2d3436' }}>Página no encontrada</h2>
      <p style={{ fontSize: '1.1rem', color: '#64748b', marginBottom: '2rem', maxWidth: '400px', lineHeight: '1.6' }}>
        Parece que te has perdido. La página que buscas no existe o no tienes permisos para verla.
      </p>
      <Link to="/" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
        Volver al Inicio
      </Link>
    </div>
  );
};

export default NotFound;