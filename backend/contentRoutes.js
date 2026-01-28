const express = require('express');
const router = express.Router();
const { DataTypes } = require('sequelize');
const sequelize = require('./database');

// --- MODELO DE CONTENIDO ---
// Definimos la estructura para guardar los textos de la web (JSON)
const Content = sequelize.define('Content', {
  language: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  welcome: { type: DataTypes.JSON },
  app: { type: DataTypes.JSON },
  thankYou: { type: DataTypes.JSON },
  termsPage: { type: DataTypes.JSON }
});

// --- RUTAS ---

// GET: Obtener contenido por idioma
router.get('/:language', async (req, res) => {
  try {
    const content = await Content.findOne({ where: { language: req.params.language } });
    if (!content) return res.status(404).json({ message: 'Content not found' });
    res.json(content); // Devuelve el objeto completo con welcome, app, etc.
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT: Guardar o Actualizar contenido
router.put('/:language', async (req, res) => {
  try {
    const { language } = req.params;
    const data = req.body; // El JSON completo de traducciones
    
    // Busca si ya existe configuración para ese idioma
    let content = await Content.findOne({ where: { language } });
    
    if (content) {
      await content.update(data); // Actualiza
    } else {
      await Content.create({ ...data, language }); // Crea nuevo
    }
    
    res.json({ message: 'Contenido guardado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al guardar contenido' });
  }
});

module.exports = router;