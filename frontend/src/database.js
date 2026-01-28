const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false // Ponlo en true si quieres ver las consultas SQL en la consola
});

module.exports = sequelize;