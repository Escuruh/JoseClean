const express = require('express');
const router = express.Router();
const { DataTypes } = require('sequelize');
const sequelize = require('./database');

// --- MODELO ADMIN ---
// Definimos la tabla para guardar el usuario y contraseña
const Admin = sequelize.define('Admin', {
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, defaultValue: 'editor' } // 'superadmin' o 'editor'
});

// --- RUTAS ---

// POST: Iniciar Sesión
router.post('/login', async (req, res) => {
  try {
    const { password } = req.body;
    // Buscamos el usuario 'admin'
    const admin = await Admin.findOne({ where: { username: 'admin' } });
    
    if (admin && admin.password === password) {
      res.json({ success: true, role: admin.role });
    } else {
      res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT: Cambiar Contraseña
router.put('/change-password', async (req, res) => {
  const { newPassword } = req.body;
  await Admin.update({ password: newPassword }, { where: { username: 'admin' } });
  res.json({ success: true, message: 'Contraseña actualizada' });
});

// --- GESTIÓN DE USUARIOS (NUEVO) ---

// GET: Listar todos los usuarios (sin devolver la contraseña)
router.get('/users', async (req, res) => {
  try {
    const admins = await Admin.findAll({ attributes: ['id', 'username', 'createdAt'] });
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Crear nuevo usuario
router.post('/users', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Faltan datos' });
    
    // Por defecto crea editores, a menos que se especifique lo contrario
    const newAdmin = await Admin.create({ username, password, role: role || 'editor' });
    res.status(201).json({ id: newAdmin.id, username: newAdmin.username });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear usuario (quizás ya existe)' });
  }
});

// PUT: Cambiar contraseña por ID
router.put('/users/:id', async (req, res) => {
  try {
    const { password } = req.body;
    await Admin.update({ password }, { where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE: Eliminar usuario
router.delete('/users/:id', async (req, res) => {
  try {
    await Admin.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;