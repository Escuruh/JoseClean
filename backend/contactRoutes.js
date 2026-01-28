const express = require('express');
const router = express.Router();
const { DataTypes } = require('sequelize');
const sequelize = require('./database');

// --- MODELO DE BASE DE DATOS ---
// Definimos la estructura de la tabla de contactos aquí mismo
const Contact = sequelize.define('Contact', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false } // Para marcar como leído en el admin
});

// --- RUTAS ---

// GET: Obtener todos los mensajes (Para que aparezcan en Admin.jsx)
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.findAll({ order: [['createdAt', 'DESC']] });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Guardar mensaje y notificar
router.post('/', async (req, res) => {
  const { name, email, phone, message } = req.body;
  console.log('Mensaje recibido:', req.body);

  // --- NOTIFICACIÓN POR WHATSAPP (Twilio) ---
  try {
    // Solo intenta enviar si las credenciales existen en el archivo .env
    if (process.env.TWILIO_SID && process.env.TWILIO_TOKEN) {
      const client = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
      
      await client.messages.create({
        from: process.env.TWILIO_FROM || 'whatsapp:+14155238886', // Número Sandbox de Twilio
        to: process.env.MY_PHONE_NUMBER, // El .env ya incluye el prefijo "whatsapp:"
        body: `🔔 *Nuevo Cliente en la Web*\n\n👤 *Nombre:* ${name}\n📞 *Tel:* ${phone}\n✉️ *Email:* ${email}\n📝 *Mensaje:* ${message}`
      });
      console.log('✅ Notificación de WhatsApp enviada');
    }
  } catch (error) {
    console.error('❌ Error al enviar WhatsApp:', error.message);
    // Detectar si la sesión de 24h caducó (Errores comunes de Sandbox: 63055, 63016, 21610)
    if (error.code === 63055 || error.code === 63016 || error.code === 21610) {
      console.error('💡 SOLUCIÓN: Envía un mensaje (ej: "Hola") desde tu celular al número de Twilio Sandbox para reactivar la ventana de 24 horas.');
    }
    if (error.code === 'ENOTFOUND') {
      console.error('💡 SOLUCIÓN: Tu servidor no tiene conexión a internet o hay un bloqueo de DNS. Revisa tu WiFi.');
    }
  }

  // --- GUARDAR EN BASE DE DATOS ---
  try {
    const newContact = await Contact.create({ name, email, phone, message });
    res.status(201).json(newContact);
  } catch (error) {
    console.error('❌ Error al guardar en BD:', error);
    res.status(500).json({ message: 'Error al guardar el mensaje' });
  }
});

// DELETE: Eliminar un mensaje
router.delete('/:id', async (req, res) => {
  try {
    await Contact.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Mensaje eliminado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH: Marcar como leído/no leído
router.patch('/:id', async (req, res) => {
  try {
    const { isRead } = req.body;
    await Contact.update({ isRead }, { where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;