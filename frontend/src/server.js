require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
const contentRoutes = require('./contentRoutes');
app.use('/api/content', contentRoutes);

const uploadRoutes = require('./upload');
app.use('/api/upload', uploadRoutes);
app.use('/uploads', express.static('uploads')); // Hacer pública la carpeta de imágenes

const contactRoutes = require('./contactRoutes');
app.use('/api/contact', contactRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('API de AMG Cleaning funcionando con SQLite 🚀');
});

// Sincronizar base de datos y arrancar servidor
sequelize.sync().then(() => {
  console.log('✅ Base de datos SQLite sincronizada');
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
});