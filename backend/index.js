require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./database');
const path = require('path');
const helmet = require('helmet');
const fs = require('fs');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// Configuración para confiar en proxies (necesario para rate-limit si hay headers X-Forwarded-For)
app.set('trust proxy', 1);

// Middleware
// Configuración de seguridad (CSP) para permitir Google Fonts y scripts propios
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://www.googletagmanager.com"], // Permite scripts de Google
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"], // Permite tus estilos y Google Fonts
      fontSrc: ["'self'", "https://fonts.gstatic.com"], // Permite los archivos de fuente de Google
      imgSrc: ["'self'", "data:", "blob:", "https://www.google-analytics.com"], // Permite pixeles de Google
      connectSrc: ["'self'", "https://www.google-analytics.com", "https://analytics.google.com"], // Permite enviar datos a Google
    },
  },
}));
app.use(cors());
app.use(express.json());

// --- RATE LIMITING (Protección contra fuerza bruta) ---

// 1. Limitador General: Para la mayoría de las rutas
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Límite de 100 peticiones por IP
  message: 'Demasiadas peticiones desde esta IP, por favor intenta de nuevo en 15 minutos.'
});
app.use('/api/', generalLimiter); // Aplicar a todas las rutas que empiecen con /api/

// 2. Limitador Estricto: Para Login y Contacto (evitar spam y fuerza bruta)
const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 10, // Límite de 10 intentos por IP
  message: 'Has excedido el límite de intentos. Por favor espera una hora.'
});
app.use('/api/auth/login', strictLimiter);
app.use('/api/contact', strictLimiter);

// --- SECCIÓN: SERVICIOS Y CONTENIDO ---
// Rutas para gestionar el contenido de la web y los servicios de limpieza
const contentRoutes = require('./contentRoutes');
app.use('/api/content', contentRoutes);

// --- SECCIÓN: CONTACTO ---
// Rutas para el formulario de contacto y mensajes de clientes
const contactRoutes = require('./contactRoutes');
app.use('/api/contact', contactRoutes);

// --- SECCIÓN: RESEÑAS ---
const reviewsRoutes = require('./reviewsRoutes');
app.use('/api/reviews', reviewsRoutes);

// --- SECCIÓN: AUTENTICACIÓN (ADMIN) ---
const authRoutes = require('./authRoutes');
app.use('/api/auth', authRoutes);

// --- SECCIÓN: UTILIDADES (IMÁGENES) ---
const uploadRoutes = require('./upload');
app.use('/api/upload', uploadRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Hacer pública la carpeta de imágenes (Ruta absoluta más segura)

// Ruta de prueba
// app.get('/', (req, res) => {
//   res.send('API de AMG Cleaning funcionando con SQLite 🚀');
// });

// --- UNIFICACIÓN: SERVIR FRONTEND (Producción) ---
// Descomenta las siguientes líneas cuando tengas la carpeta 'build' o 'dist' de tu frontend generada.
// Esto permitirá que al entrar a tu dominio, se cargue la página web.

const localDist = path.join(__dirname, 'dist');
const devDist = path.join(__dirname, '../frontend/dist');
const distPath = fs.existsSync(localDist) ? localDist : devDist;

app.use(express.static(distPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// Sincronizar base de datos y arrancar servidor
sequelize.sync().then(() => {
  console.log('✅ Base de datos SQLite sincronizada');
  
  // --- CREAR ADMIN POR DEFECTO SI NO EXISTE ---
  const Admin = sequelize.models.Admin;
  Admin.count().then(count => {
    if (count === 0) {
      Admin.create({ username: 'admin', password: 'Nq16200c45!#', role: 'superadmin' });
      console.log('👤 Super Admin creado por defecto: admin / Nq16200c45!#');
    }
  });

  app.listen(PORT, () => {
    // Lista de colores ANSI para la terminal
    const colors = [
      '\x1b[31m', // Rojo
      '\x1b[32m', // Verde
      '\x1b[33m', // Amarillo
      '\x1b[34m', // Azul
      '\x1b[35m', // Magenta
      '\x1b[36m', // Cyan
      '\x1b[91m', // Rojo Brillante
      '\x1b[92m', // Verde Brillante
      '\x1b[93m', // Amarillo Brillante
      '\x1b[94m', // Azul Brillante
      '\x1b[95m', // Magenta Brillante
      '\x1b[96m'  // Cyan Brillante
    ];
    const reset = '\x1b[0m';
    const randomColor = () => colors[Math.floor(Math.random() * colors.length)];

    console.log(`\x1b[33m            -=+    
  @@    ----==+*    
 @@   -+--===       
 @@   +*-++=        
  @@ ===-==         
   @@#=====@@@@@    
      ----=-   @@   
       ------ @@    
        =--==-=     
         ##+===#@@  
         @       @@ ${reset}
  ${randomColor()}██╗  ██╗███████╗███████╗███████╗███╗   ███╗██████╗  █████╗ ████████╗                     
  ██║ ██╔╝██╔════╝██╔════╝██╔════╝████╗ ████║██╔══██╗██╔══██╗╚══██╔══╝     
  █████╔╝ █████╗  ███████╗███████╗██╔████╔██║██████╔╝███████║   ██║   
  ██╔═██╗ ██╔══╝  ╚════██║╚════██║██║╚██╔╝██║██╔══██╗██╔══██║   ██║   
  ██║  ██╗███████╗███████║███████║██║ ╚═╝ ██║██║  ██║██║  ██║   ██║   
  ╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ${reset}
  
  ${randomColor()}\x1b[5m>>> SERVIDOR WEB ACTIVO <<<${reset}`);
    console.log(`Servidor corriendo en el puerto ${PORT}`);
    const used = process.memoryUsage().heapUsed / 1024 / 1024;
    console.log(` Memoria RAM usada: ${Math.round(used * 100) / 100} MB`);
  });
}).catch((error) => {
  console.error(' Error al conectar o sincronizar la base de datos:', error);
});
