const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const nodemailer = require('nodemailer');

// Configuración de Nodemailer (Asegúrate de tener las variables en tu .env)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// POST: Guardar nuevo mensaje y enviar correo
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    // 1. Guardar en base de datos
    const newContact = await Contact.create({ name, email, phone, message });

    // 2. Enviar correo de notificación (si están configuradas las credenciales)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
        subject: `Nuevo mensaje de ${name} - AMG Cleaning`,
        text: `Has recibido un nuevo mensaje de contacto:\n\nNombre: ${name}\nEmail: ${email}\nTeléfono: ${phone}\nMensaje: ${message}`
      };

      transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.error('Error enviando correo:', err);
        else console.log('Correo enviado:', info.response);
      });
    }

    res.status(201).json(newContact);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al procesar el mensaje' });
  }
});

// GET: Obtener mensajes (para el Admin Panel)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    const { count, rows } = await Contact.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      data: rows,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE: Eliminar mensaje
router.delete('/:id', async (req, res) => {
  try {
    await Contact.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Mensaje eliminado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH: Marcar como leído
router.patch('/:id', async (req, res) => {
  try {
    const { isRead } = req.body;
    await Contact.update({ isRead }, { where: { id: req.params.id } });
    res.json({ message: 'Estado actualizado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;