-- схема бд для приложения "рецепты и ингредиенты"
-- связь: ingredients.recipe_id -> recipes.id (один ко многим)

PRAGMA foreign_keys = ON;

-- таблица рецептов
CREATE TABLE IF NOT EXISTS recipes (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  difficulty    TEXT    NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  cooking_time  INTEGER NOT NULL CHECK (cooking_time > 0) -- минуты
);

-- таблица ингредиентов
CREATE TABLE IF NOT EXISTS ingredients (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id  INTEGER NOT NULL,
  name       TEXT    NOT NULL,
  quantity   REAL    NOT NULL CHECK (quantity > 0),
  unit       TEXT    NOT NULL,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

-- индексы для ускорения фильтрации и join
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_ingredients_recipe  ON ingredients(recipe_id);