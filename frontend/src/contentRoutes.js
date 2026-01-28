const express = require('express');
const router = express.Router();
const Content = require('./Content');

router.get('/:language', async (req, res) => {
  try {
    const content = await Content.findOne({ where: { language: req.params.language } });
    if (!content) return res.status(404).json({ message: 'Content not found' });
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:language', async (req, res) => {
  try {
    const { language } = req.params;
    const data = req.body;
    
    let content = await Content.findOne({ where: { language } });
    
    if (content) {
      await content.update(data);
    } else {
      await Content.create({ ...data, language });
    }
    
    res.json({ message: 'Content updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;