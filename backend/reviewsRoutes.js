const express = require('express');
const router = express.Router();
const { DataTypes } = require('sequelize');
const sequelize = require('./database');

// Definir modelo simplificado aquí si no existe en models/
const Review = sequelize.define('Review', {
  author: { type: DataTypes.STRING, allowNull: false },
  text: { type: DataTypes.TEXT, allowNull: false },
  rating: { type: DataTypes.INTEGER, defaultValue: 5 },
  type: { type: DataTypes.STRING, defaultValue: "Cliente" }
});

router.get('/', async (req, res) => {
  const reviews = await Review.findAll();
  res.json(reviews);
});

router.post('/', async (req, res) => {
  const { author, text, rating, type } = req.body;
  const newReview = await Review.create({ author, text, rating, type });
  res.json(newReview);
});

module.exports = router;