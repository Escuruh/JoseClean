const { Sequelize } = require('sequelize');
const path = require('path');

// Configuración de Sequelize para SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'), // Archivo donde se guardarán los datos
  logging: false, // Pon true si quieres ver las consultas SQL en la consola
});

module.exports = sequelize;