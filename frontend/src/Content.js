const { DataTypes } = require('sequelize');
const sequelize = require('../src/database');

const Content = sequelize.define('Content', {
  language: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  welcome: {
    type: DataTypes.JSON
  },
  app: {
    type: DataTypes.JSON
  },
  thankYou: {
    type: DataTypes.JSON
  },
  termsPage: {
    type: DataTypes.JSON
  }
});

module.exports = Content;