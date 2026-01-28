import React, { useState, useEffect } from 'react';
import './App.css';

// Componente recursivo para el editor visual
const RecursiveField = ({ data, path, onUpdate, onDelete, onAdd, onUpload, level = 0 }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [rating, setRating] = useState(data); // Estado local para el rating

  // Componente interno para Skeleton en Admin
  const ImageWithSkeleton = ({ src, alt, style, ...props }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    return (
      <>
        {!isLoaded && <div className="skeleton" style={{ borderRadius: 'inherit' }}></div>}
        <img
          src={src}
          alt={alt}
          style={{ ...style, opacity: isLoaded ? 1 : 0, transition: 'opacity 0.3s ease' }}
          onLoad={() => setIsLoaded(true)}
          {...props}
        />
      </>
    );
  };

  // Componente de selección de estrellas
  const StarRatingSelector = ({ value, onChange }) => {
    return (
      <div style={{ display: 'flex', gap: '0.5rem', cursor: 'pointer' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            style={{
              fontSize: '1.5rem',
              color: star <= value ? '#f1c40f' : '#ddd',
              transition: 'color 0.2s'
            }}
            onClick={() => {
              onChange(star);
            }}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  useEffect(() => {
    // Actualizar el estado local cuando cambie el valor de data
    setRating(data);
  }, [data]);

  const indent = { 
    marginLeft: level > 0 ? '1.5rem' : '0', 
    paddingLeft: level > 0 ? '1rem' : '0',
    borderLeft: level > 0 ? '2px solid #f1f5f9' : 'none'
  };

  if (data === null || data === undefined) return null;

  // Helper para obtener etiqueta legible y evitar errores con índices numéricos
  const getLabel = (key) => {
    if (typeof key === 'number') return `Elemento ${key + 1}`;
    if (!key) return '';
    return String(key).replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
  };

  // Caso: String o Número (Campo editable)
  if (typeof data === 'string' || typeof data === 'number') {
    const lastKey = path[path.length - 1];
    const label = getLabel(lastKey);

    // Detectar si es un campo de imagen basado en el nombre de la clave
    const isImageField = typeof lastKey === 'string' && /image|img|logo|photo|avatar/i.test(lastKey);
    
    const isLong = String(data).length > 60;
    
    return (
      <div style={{ marginBottom: '1.2rem', ...indent }}>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '0.4rem' }}>
         {label}
        </label>
       <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
         <div style={{ flex: 1 }}>
           {lastKey === 'rating' ? (
             <StarRatingSelector
               value={rating}
               onChange={(newRating) => {
                 onUpdate(path, newRating);
                 setRating(newRating); // Actualizar el estado local también
               }}
             />
           ) : (
             isLong ? (
               <textarea
                 className="input-field"
                 value={data}
                 onChange={(e) => onUpdate(path, e.target.value)}
                 rows={3}
                 style={{ width: '100%', fontSize: '0.95rem', fontFamily: 'inherit' }}
               />
             ) : (
               <input
                 type={typeof data === 'number' ? 'number' : 'text'}
                 className="input-field"
                 value={data}
                 onChange={(e) => onUpdate(path, typeof data === 'number' ? Number(e.target.value) : e.target.value)}
                 style={{ width: '100%', fontSize: '0.95rem' }}
               />
             )
           )}
         </div>
         {isImageField && typeof data === 'string' && data && (
           <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0', flexShrink: 0, background: '#fff', position: 'relative' }} title="Vista previa">
             <ImageWithSkeleton src={data} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} loading="lazy" />
           </div>
         )}
         {isImageField && (
            <label className="btn-outline" style={{ padding: '0.6rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'fit-content', marginTop: '0' }} title="Subir imagen">
              📷
              <input 
                type="file" 
                accept="image/*" 

                style={{ display: 'none' }} 
                onChange={(e) => {
                  if (e.target.files[0]) {
                    onUpload(e.target.files[0]).then(url => {
                      if (url) onUpdate(path, url);
                    });
                  }
                }} 
              />
            </label>
          )}
        </div>
      </div>
    );
  }

  // Caso: Array (Lista)
  if (Array.isArray(data)) {
     const lastKey = path.length > 0 ? path[path.length - 1] : 'Lista';
     const label = getLabel(lastKey);
     
     return (
       <div style={{ marginBottom: '2rem', ...indent }}>
         <h4 style={{ fontSize: '1rem', color: '#1e40af', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
           <span style={{ background: '#eff6ff', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem' }}>Lista</span>
           {label} ({data.length})
           <button 
             onClick={() => setIsExpanded(!isExpanded)}
             style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#1e40af', opacity: 0.7 }}
             title={isExpanded ? "Colapsar" : "Expandir"}
           >
             {isExpanded ? '▼' : '▶'}
           </button>
         </h4>
         {isExpanded && (
           <>
             {data.map((item, index) => (
               <div key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                 <div style={{ flex: 1 }}>
                   <RecursiveField data={item} path={[...path, index]} onUpdate={onUpdate} onDelete={onDelete} onAdd={onAdd} onUpload={onUpload} level={level + 1} />
                 </div>
                 <button 
                   onClick={() => onDelete([...path, index])}
                   style={{ marginTop: '10px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '8px', cursor: 'pointer', padding: '0.4rem', fontSize: '1rem', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                   title="Eliminar elemento"
                 >
                   🗑️
                 </button>
               </div>
             ))}
             <button 
               onClick={() => onAdd(path)}
               style={{ marginTop: '1rem', background: '#eff6ff', border: '1px dashed #1e40af', borderRadius: '8px', cursor: 'pointer', padding: '0.5rem', width: '100%', color: '#1e40af', fontWeight: '600', transition: 'background 0.2s' }}
             >
               + Agregar nuevo elemento
             </button>
           </>
         )}
       </div>
     );
  }

  // Caso: Objeto (Sección)
  if (typeof data === 'object') {
    const lastKey = path.length > 0 ? path[path.length - 1] : '';
    const label = getLabel(lastKey);

    return (
      <div style={{ marginBottom: '2rem', ...indent }}>
        {label && (
          <h3 style={{ fontSize: '1.2rem', color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', marginBottom: '1.5rem', marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {label}
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#64748b' }}
              title={isExpanded ? "Colapsar" : "Expandir"}
            >
              {isExpanded ? '▼' : '▶'}
            </button>
          </h3>
        )}
        {isExpanded && Object.keys(data).map((key) => (
          <RecursiveField key={key} data={data[key]} path={[...path, key]} onUpdate={onUpdate} onDelete={onDelete} onAdd={onAdd} onUpload={onUpload} level={level + 1} />
        ))}
      </div>
    );
  }
  return null;
};

// Componente para la Bandeja de Entrada
const Inbox = ({ onDelete }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/contact?page=${currentPage}&limit=5`)
      .then(res => res.json())
      .then(response => {
        if (response.data) {
          setMessages(response.data);
          setTotalPages(response.totalPages);
        } else {
          // Fallback por si el backend devuelve solo el array (versión anterior)
          setMessages(Array.isArray(response) ? response : []);
        }
        setLoading(false);
      })
      .catch(err => setLoading(false));
  }, [currentPage]);

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este mensaje?')) return;
    try {
      await fetch(`/api/contact/${id}`, { method: 'DELETE' });
      setMessages(messages.filter(m => m.id !== id));
      onDelete('Mensaje eliminado');
      
      // Si borramos el último mensaje de una página, volver a la anterior
      if (messages.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleRead = async (id, currentStatus) => {
    try {
      await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !currentStatus })
      });
      setMessages(messages.map(m => m.id === id ? { ...m, isRead: !currentStatus } : m));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="loading-spinner" style={{ margin: '2rem auto' }}></div>;
  if (messages.length === 0) return <div style={{textAlign: 'center', color: '#666', marginTop: '2rem'}}>No hay mensajes en esta página 📭</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {messages.map(msg => (
        <div key={msg.id} style={{ 
          background: msg.isRead ? '#f8fafc' : 'white', 
          padding: '1.5rem', 
          borderRadius: '12px', 
          border: '1px solid #e2e8f0', 
          borderLeft: msg.isRead ? '1px solid #e2e8f0' : '4px solid #1e40af',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
          opacity: msg.isRead ? 0.85 : 1
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <h4 style={{ margin: 0, color: msg.isRead ? '#64748b' : '#1e40af', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {msg.name} {!msg.isRead && <span style={{fontSize: '0.7rem', background: '#1e40af', color: 'white', padding: '2px 8px', borderRadius: '12px'}}>NUEVO</span>}
            </h4>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem' }}>
            📧 {msg.email} | 📞 {msg.phone || 'Sin teléfono'}
          </div>
          <p style={{ background: msg.isRead ? 'white' : '#f8fafc', padding: '1rem', borderRadius: '8px', color: '#333', fontSize: '0.95rem', lineHeight: '1.5', border: '1px solid #f1f5f9' }}>
            {msg.message}
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button 
              onClick={() => handleToggleRead(msg.id, msg.isRead)}
              style={{ background: 'white', color: '#1e40af', border: '1px solid #1e40af', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '500' }}
            >
              {msg.isRead ? '✉️ Marcar no leído' : '✓ Marcar leído'}
            </button>
            <button 
              onClick={() => handleDelete(msg.id)}
              style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      ))}

      {/* Controles de Paginación */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', alignItems: 'center' }}>
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="btn-outline"
            style={{ padding: '0.5rem 1rem', opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            ← Anterior
          </button>
          <span style={{ color: '#64748b', fontWeight: '500' }}>
            Página {currentPage} de {totalPages}
          </span>
          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="btn-outline"
            style={{ padding: '0.5rem 1rem', opacity: currentPage === totalPages ? 0.5 : 1 }}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
};

// Componente para Gestión de Usuarios (Contraseñas)
const UserManagement = ({ showToast }) => {
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'editor' });

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/auth/users');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password) return;
    
    try {
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      
      if (res.ok) {
        showToast('Usuario creado correctamente', 'success');
        setNewUser({ username: '', password: '', role: 'editor' });
        fetchUsers();
      } else {
        showToast('Error: El usuario ya existe o datos inválidos', 'error');
      }
    } catch (error) {
      showToast('Error de conexión', 'error');
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (!window.confirm(`¿Eliminar al usuario "${username}"?`)) return;
    await fetch(`/api/auth/users/${id}`, { method: 'DELETE' });
    showToast('Usuario eliminado', 'success');
    fetchUsers();
  };

  const handleUpdatePassword = async (id) => {
    const newPass = prompt('Ingresa la nueva contraseña:');
    if (!newPass) return;

    await fetch(`/api/auth/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPass })
    });
    showToast('Contraseña actualizada', 'success');
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem', color: '#1e40af' }}>Gestión de Accesos</h2>
      
      <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '2rem' }}>
        <h4 style={{ marginTop: 0, marginBottom: '1rem' }}>Agregar Nuevo Admin</h4>
        <form onSubmit={handleAddUser} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <input type="text" placeholder="Usuario" className="input-field" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} required />
          <input type="password" placeholder="Contraseña" className="input-field" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
          <select className="input-field" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
            <option value="editor">Editor (Solo contenido)</option>
            <option value="superadmin">Super Admin (Total)</option>
          </select>
          <button type="submit" className="btn-primary" style={{ padding: '0.8rem 1.5rem' }}>Crear</button>
        </form>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {users.map(user => (
          <div key={user.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>👤 {user.username}</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => handleUpdatePassword(user.id)} className="btn-outline" style={{ fontSize: '0.8rem' }}>🔑 Cambiar Clave</button>
              <button onClick={() => handleDeleteUser(user.id, user.username)} style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

function Admin({ onBack, initialTranslations }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const auth = localStorage.getItem('admin_auth');
    const expiry = localStorage.getItem('admin_auth_expiry');
    // const role = localStorage.getItem('admin_role'); // Podríamos leerlo aquí si fuera necesario en el estado inicial
    // Verificar si existe la sesión y si la hora actual es menor a la de expiración
    if (auth === 'true' && expiry && parseInt(expiry) > Date.now()) {
      return true;
    }
    return false;
  });
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('es');
  const [currentRole, setCurrentRole] = useState(() => localStorage.getItem('admin_role') || 'editor');
  const [editorData, setEditorData] = useState(null); // Datos en formato Objeto para el editor visual
  const [jsonString, setJsonString] = useState('');   // Datos en formato String para el modo JSON
  const [isJsonMode, setIsJsonMode] = useState(false); // Toggle entre modos
  const [activeSection, setActiveSection] = useState(''); // Sección activa del menú lateral
  const [searchTerm, setSearchTerm] = useState(''); // Estado para el buscador
  const [status, setStatus] = useState('');
  const [toast, setToast] = useState(null); // Estado para la notificación

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000); // Desaparece a los 3 segundos
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();

      if (data.success) {
        setIsAuthenticated(true);
        localStorage.setItem('admin_auth', 'true');
        localStorage.setItem('admin_role', data.role);
        setCurrentRole(data.role);
        localStorage.setItem('admin_auth_expiry', (Date.now() + 3600000).toString()); // Expira en 1 hora (3600000 ms)
      } else {
        alert('Contraseña incorrecta');
      }
    } catch (error) {
      console.error(error);
      alert('Error de conexión con el servidor');
    }
  };

  // Cargar contenido al entrar o cambiar idioma
  useEffect(() => {
    if (isAuthenticated) {
      fetchContent();
    }
  }, [isAuthenticated, language]);

  const performLogout = () => {
    localStorage.removeItem('admin_auth');
    localStorage.removeItem('admin_auth_expiry');
    localStorage.removeItem('admin_role');
    setIsAuthenticated(false);
    onBack();
  };

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      performLogout();
    }
  };

  // Verificar expiración automáticamente cada minuto (por si dejas la pestaña abierta)
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const interval = setInterval(() => {
      const expiry = localStorage.getItem('admin_auth_expiry');
      if (!expiry || parseInt(expiry) < Date.now()) {
        alert('Tu sesión ha expirado por seguridad.');
        performLogout();
      }
    }, 60000); // Revisar cada 60 segundos

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const fetchContent = async () => {
    setStatus('Cargando datos...');
    try {
      const res = await fetch(`/api/content/${language}`);
      if (res.ok) {
        const data = await res.json();
        const { id, createdAt, updatedAt, ...editableData } = data;
        setEditorData(editableData);
        setJsonString(JSON.stringify(editableData, null, 2));
        
        // Seleccionar la primera sección por defecto si no hay ninguna activa
        const keys = Object.keys(editableData);
        if (keys.length > 0 && (!activeSection || (!keys.includes(activeSection) && activeSection !== 'inbox' && activeSection !== 'users'))) {
          setActiveSection(keys[0]);
        }
        setStatus('');
      } else {
        setStatus('Cargando base local...');
        const localData = initialTranslations[language];
        setEditorData(localData);
        setJsonString(JSON.stringify(localData, null, 2));
        
        const keys = Object.keys(localData);
        if (keys.length > 0 && (!activeSection || (!keys.includes(activeSection) && activeSection !== 'inbox' && activeSection !== 'users'))) {
          setActiveSection(keys[0]);
        }
        setStatus('');
      }
    } catch (err) {
      setStatus('Error de conexión. Usando datos locales.');
      const localData = initialTranslations[language];
      setEditorData(localData);
      setJsonString(JSON.stringify(localData, null, 2));
      const keys = Object.keys(localData);
      if (keys.length > 0 && (!activeSection || (!keys.includes(activeSection) && activeSection !== 'inbox' && activeSection !== 'users'))) {
        setActiveSection(keys[0]);
      }
    }
  };

  // Actualizar un campo específico en el editor visual
  const handleFieldUpdate = (path, value) => {
    setEditorData(prev => {
      const newData = JSON.parse(JSON.stringify(prev)); // Clon profundo simple
      let current = newData;
      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  // Eliminar un elemento de una lista
  const handleDeleteItem = (path) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este elemento?')) return;

    setEditorData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      const parentPath = path.slice(0, -1);
      const index = path[path.length - 1];
      
      let current = newData;
      for (let i = 0; i < parentPath.length; i++) {
        current = current[parentPath[i]];
      }
      
      if (Array.isArray(current)) {
        current.splice(index, 1);
      }
      return newData;
    });
  };

  // Agregar un nuevo elemento a una lista
  const handleAddItem = (path) => {
    setEditorData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      let current = newData;
      for (let i = 0; i < path.length; i++) {
        current = current[path[i]];
      }
      
      if (Array.isArray(current)) {
        let newItem = "";
        // Intentar clonar la estructura del primer elemento si existe
        if (current.length > 0) {
          const template = current[0];
          if (typeof template === 'object' && template !== null) {
            newItem = {};
            Object.keys(template).forEach(key => {
              newItem[key] = typeof template[key] === 'number' ? 0 : "";
            });
          } else if (typeof template === 'number') {
            newItem = 0;
          }
        }
        current.push(newItem);
      }
      return newData;
    });
  };

  const toggleMode = () => {
    if (isJsonMode) {
      // De JSON a Visual: Validar y parsear
      try {
        const parsed = JSON.parse(jsonString);
        setEditorData(parsed);
        setIsJsonMode(false);
      } catch (e) {
        showToast('Error: JSON inválido, corrige antes de cambiar', 'error');
      }
    } else {
      // De Visual a JSON: Stringify
      setJsonString(JSON.stringify(editorData, null, 2));
      setIsJsonMode(true);
    }
  };

  // Helper para nombres de secciones amigables
  const getSectionLabel = (key) => {
    const labels = {
      welcome: '👋 Bienvenida',
      app: '📱 Contenido Principal',
      thankYou: '🎉 Página Gracias',
      termsPage: '📄 Términos y Cond.'
    };
    return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
  };

  const handleRestore = () => {
    if (window.confirm('¿Estás seguro? Esto restaurará los textos originales de fábrica y perderás los cambios actuales.')) {
      const originalData = JSON.parse(JSON.stringify(initialTranslations[language]));
      setEditorData(originalData);
      setJsonString(JSON.stringify(originalData, null, 2));
      showToast('Valores originales restaurados. Recuerda guardar.', 'success');
    }
  };

  // Manejar subida de imagen
  const handleFileUpload = async (file) => {
    setStatus('Subiendo imagen...');
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      setStatus('');
      showToast('¡Imagen subida correctamente!', 'success');
      return data.url;
    } catch (err) {
      setStatus('');
      showToast('Error al subir imagen', 'error');
      return null;
    }
  };

  const handleSave = async () => {
    setStatus('Guardando...');
    try {
      const payload = isJsonMode ? JSON.parse(jsonString) : editorData;
      
      const res = await fetch(`/api/content/${language}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setStatus('');
        // Sincronizar ambos estados
        setEditorData(payload);
        setJsonString(JSON.stringify(payload, null, 2));
        showToast('¡Cambios guardados correctamente!', 'success');
      } else {
        setStatus('');
        showToast('Error al guardar en el servidor', 'error');
      }
    } catch (err) {
      setStatus('');
      showToast('Error: Formato JSON inválido (revisa comas y comillas)', 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="booking-card" style={{ width: '100%', maxWidth: '400px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Panel de Administración</h2>
          <form onSubmit={handleLogin} className="booking-form">
            <input
              type="password"
              className="input-field"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Ingresar</button>
            <button type="button" className="btn-outline" onClick={onBack} style={{ width: '100%', marginTop: '1rem', textAlign: 'center' }}>Volver a la web</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {toast && (
        <div className={`toast-notification ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '⚠️'} {toast.message}
        </div>
      )}
      <header className="header">
        <div className="logo">Admin Panel 🛠️</div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', background: '#e0f2fe', color: '#0369a1', padding: '0.3rem 0.8rem', borderRadius: '20px', fontWeight: '600', textTransform: 'uppercase' }}>
            {currentRole === 'superadmin' ? '👑 Super Admin' : '✏️ Editor'}
          </span>
          <span style={{ fontSize: '0.9rem', color: '#636e72' }}>{status}</span>
          <button className="btn-outline" onClick={handleLogout}>Cerrar Sesión</button>
        </div>
      </header>
      <main className="hero" style={{ flexDirection: 'column', alignItems: 'center', background: 'white', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '1000px', display: 'flex', flexDirection: 'column', gap: '1rem', height: '80vh' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontWeight: 'bold' }}>Idioma a editar:</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="language-select"
              >
                <option value="es">🇪🇸 Español</option>
                <option value="en">🇺🇸 Inglés</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-outline" onClick={handleRestore} style={{ borderColor: '#ef4444', color: '#ef4444' }} title="Restaurar valores de fábrica">
                ↺ Restaurar
              </button>
              <button className="btn-outline" onClick={toggleMode}>
                {isJsonMode ? '🎨 Modo Visual' : 'code Modo JSON'}
              </button>
              <button className="btn-primary" onClick={handleSave}>💾 Guardar</button>
            </div>
          </div>
          
          <div style={{ display: 'flex', flex: 1, gap: '1.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }}>
            
            {/* Barra Lateral (Solo en modo visual) */}
            {!isJsonMode && editorData && (
              <div style={{ width: '260px', overflowY: 'auto', borderRight: '1px solid #e2e8f0', padding: '1rem', background: 'white' }}>
                <input 
                  type="text" 
                  placeholder="Buscar sección..." 
                  className="input-field" 
                  style={{ marginBottom: '1rem', padding: '0.6rem', fontSize: '0.9rem', width: '100%' }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                
                <button
                  className={`admin-sidebar-btn ${activeSection === 'inbox' ? 'active' : ''}`}
                  onClick={() => setActiveSection('inbox')}
                  style={{ fontWeight: 'bold', color: activeSection === 'inbox' ? '#1e40af' : '#2d3436', marginBottom: '1rem', background: activeSection === 'inbox' ? '#eff6ff' : 'transparent' }}
                >
                  📨 Bandeja de Entrada
                </button>
                {currentRole === 'superadmin' && (
                  <button
                    className={`admin-sidebar-btn ${activeSection === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveSection('users')}
                    style={{ fontWeight: 'bold', color: activeSection === 'users' ? '#1e40af' : '#2d3436', marginBottom: '1rem', background: activeSection === 'users' ? '#eff6ff' : 'transparent' }}
                  >
                    👥 Usuarios Admin
                  </button>
                )}
                <button
                  className="admin-sidebar-btn"
                  onClick={handleLogout}
                  style={{ fontWeight: 'bold', color: '#e11d48', marginBottom: '1rem' }}
                >
                  🚪 Cerrar Sesión
                </button>
                <hr style={{ border: '0', borderTop: '1px solid #e2e8f0', marginBottom: '1rem' }} />

                <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '1rem', letterSpacing: '0.05em' }}>Secciones</h3>
                {Object.keys(editorData).filter(key => getSectionLabel(key).toLowerCase().includes(searchTerm.toLowerCase())).map(key => (
                  <button
                    key={key}
                    className={`admin-sidebar-btn ${activeSection === key ? 'active' : ''}`}
                    onClick={() => setActiveSection(key)}
                  >
                    {getSectionLabel(key)}
                  </button>
                ))}
              </div>
            )}

            {/* Área de Contenido */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
              {isJsonMode ? (
                <textarea
                  className="input-field"
                  style={{ width: '100%', height: '100%', fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.5', resize: 'none', border: 'none', background: 'transparent' }}
                  value={jsonString}
                  onChange={(e) => setJsonString(e.target.value)}
                  spellCheck="false"
                />
              ) : (
                activeSection === 'inbox' ? (
                  <div>
                    <h2 style={{ marginBottom: '2rem', color: '#1e40af' }}>Bandeja de Entrada</h2>
                    <Inbox onDelete={(msg) => showToast(msg, 'success')} />
                  </div>
                ) : activeSection === 'users' && currentRole === 'superadmin' ? (
                  <UserManagement showToast={showToast} />
                ) : editorData && activeSection ? (
                  <div>
                    <h2 style={{ marginBottom: '2rem', color: '#1e40af' }}>{getSectionLabel(activeSection)}</h2>
                    <RecursiveField 
                      data={editorData[activeSection]} 
                      path={[activeSection]} 
                      onUpdate={handleFieldUpdate} 
                      onDelete={handleDeleteItem}
                      onAdd={handleAddItem}
                      onUpload={handleFileUpload}
                    />
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>Cargando editor...</div>
                )
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Admin;