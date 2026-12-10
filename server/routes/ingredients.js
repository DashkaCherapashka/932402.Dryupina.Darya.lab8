// обновление и удаление ингредиентов по их id
const express = require('express');
const db = require('../db');
const router = express.Router();

// обновить ингредиент
router.put('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM ingredients WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'ингредиент не найден' });

    const { name, quantity, unit } = req.body || {};
    const errors = [];
    if (!name || typeof name !== 'string' || !name.trim()) errors.push('название обязательно');
    if (typeof quantity !== 'number' || !(quantity > 0)) errors.push('количество должно быть больше 0');
    if (!unit || typeof unit !== 'string' || !unit.trim()) errors.push('единица измерения обязательна');
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    db.prepare('UPDATE ingredients SET name = ?, quantity = ?, unit = ? WHERE id = ?')
      .run(name.trim(), quantity, unit.trim(), id);

    res.json(db.prepare('SELECT * FROM ingredients WHERE id = ?').get(id));
  } catch (err) { next(err); }
});

// удалить ингредиент
router.delete('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM ingredients WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'ингредиент не найден' });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;