// маршруты для работы с рецептами: crud + фильтрация
const express = require('express');
const db = require('../db');
const router = express.Router();

// допустимые значения сложности
const ALLOWED_DIFFICULTY = ['easy', 'medium', 'hard'];

// список рецептов с фильтрами ?difficulty=&maxTime=
router.get('/', (req, res, next) => {
  try {
    const { difficulty, maxTime } = req.query;
    const where = [];
    const params = {};

    if (difficulty) {
      if (!ALLOWED_DIFFICULTY.includes(difficulty)) {
        return res.status(400).json({ error: 'недопустимое значение difficulty' });
      }
      where.push('difficulty = @difficulty');
      params.difficulty = difficulty;
    }

    if (maxTime !== undefined) {
      const n = Number(maxTime);
      if (!Number.isInteger(n) || n <= 0) {
        return res.status(400).json({ error: 'maxTime должен быть положительным числом' });
      }
      where.push('cooking_time <= @maxTime');
      params.maxTime = n;
    }

    // условия собираются из проверенных значений, параметры защищают от инъекций
    const sql = `
      SELECT id, name, difficulty, cooking_time
      FROM recipes
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY cooking_time ASC
    `;
    res.json(db.prepare(sql).all(params));
  } catch (err) { next(err); }
});

// один рецепт по id вместе с ингредиентами
router.get('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'некорректный id' });

    const recipe = db.prepare('SELECT * FROM recipes WHERE id = ?').get(id);
    if (!recipe) return res.status(404).json({ error: 'рецепт не найден' });

    const ingredients = db
      .prepare('SELECT id, name, quantity, unit FROM ingredients WHERE recipe_id = ?')
      .all(id);

    res.json({ ...recipe, ingredients });
  } catch (err) { next(err); }
});

// создать рецепт
router.post('/', (req, res, next) => {
  try {
    const { name, difficulty, cooking_time } = req.body || {};
    const errors = validateRecipe({ name, difficulty, cooking_time });
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    const info = db
      .prepare('INSERT INTO recipes (name, difficulty, cooking_time) VALUES (?, ?, ?)')
      .run(name.trim(), difficulty, cooking_time);

    const created = db.prepare('SELECT * FROM recipes WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) { next(err); }
});

// обновить рецепт
router.put('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM recipes WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'рецепт не найден' });

    const { name, difficulty, cooking_time } = req.body || {};
    const errors = validateRecipe({ name, difficulty, cooking_time });
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    db.prepare(
      'UPDATE recipes SET name = ?, difficulty = ?, cooking_time = ? WHERE id = ?'
    ).run(name.trim(), difficulty, cooking_time, id);

    res.json(db.prepare('SELECT * FROM recipes WHERE id = ?').get(id));
  } catch (err) { next(err); }
});

// удалить рецепт (ингредиенты уйдут каскадно)
router.delete('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM recipes WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'рецепт не найден' });
    res.status(204).end();
  } catch (err) { next(err); }
});

// ингредиенты рецепта
router.get('/:id/ingredients', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const recipe = db.prepare('SELECT id FROM recipes WHERE id = ?').get(id);
    if (!recipe) return res.status(404).json({ error: 'рецепт не найден' });

    res.json(
      db.prepare('SELECT id, name, quantity, unit FROM ingredients WHERE recipe_id = ?').all(id)
    );
  } catch (err) { next(err); }
});

// добавить ингредиент к рецепту
router.post('/:id/ingredients', (req, res, next) => {
  try {
    const recipeId = Number(req.params.id);
    const recipe = db.prepare('SELECT id FROM recipes WHERE id = ?').get(recipeId);
    if (!recipe) return res.status(404).json({ error: 'рецепт не найден' });

    const { name, quantity, unit } = req.body || {};
    const errors = validateIngredient({ name, quantity, unit });
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });

    const info = db
      .prepare('INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES (?, ?, ?, ?)')
      .run(recipeId, name.trim(), quantity, unit.trim());

    res.status(201).json(
      db.prepare('SELECT * FROM ingredients WHERE id = ?').get(info.lastInsertRowid)
    );
  } catch (err) { next(err); }
});

// валидация рецепта
function validateRecipe({ name, difficulty, cooking_time }) {
  const errs = [];
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errs.push('название должно содержать минимум 2 символа');
  }
  if (!ALLOWED_DIFFICULTY.includes(difficulty)) {
    errs.push('difficulty должно быть easy/medium/hard');
  }
  if (!Number.isInteger(cooking_time) || cooking_time <= 0) {
    errs.push('cooking_time должен быть целым положительным числом');
  }
  return errs;
}

// валидация ингредиента
function validateIngredient({ name, quantity, unit }) {
  const errs = [];
  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    errs.push('название ингредиента обязательно');
  }
  if (typeof quantity !== 'number' || !(quantity > 0)) {
    errs.push('количество должно быть больше 0');
  }
  if (!unit || typeof unit !== 'string' || unit.trim().length < 1) {
    errs.push('единица измерения обязательна');
  }
  return errs;
}

module.exports = router;