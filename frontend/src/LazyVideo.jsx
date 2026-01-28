import React, { useState, useEffect, useRef } from 'react';

const LazyVideo = ({ src, poster, className }) => {
  const [shouldLoad, setShouldLoad] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    // Retrasamos la carga del video para no bloquear el renderizado inicial (LCP)
    // Esto permite que el navegador descargue primero el CSS, JS y la imagen poster.
    const timer = setTimeout(() => {
      setShouldLoad(true);
    }, 2000); // Espera 2 segundos antes de solicitar el video

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (shouldLoad && videoRef.current) {
      videoRef.current.load(); // Forzar al navegador a procesar el nuevo <source>
    }
  }, [shouldLoad]);

  return (
    <video
      ref={videoRef}
      className={className}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="none" // Clave: no descargar nada hasta que se inyecte el source
    >
      {shouldLoad && <source src={src} type="video/mp4" />}
    </video>
  );
};

export default LazyVideo;