// точка входа express-сервера
const path = require('path');
const express = require('express');

// подключаем бд (создаст файл и таблицы при первом запуске)
require('./db');

// api-роуты
const recipesRouter = require('./routes/recipes');
const ingredientsRouter = require('./routes/ingredients');

const app = express();
const PORT = process.env.PORT || 3005;

// разбор json-тела запросов
app.use(express.json());

// раздача статики из public/
app.use(express.static(path.join(__dirname, '..', 'public')));

// api-роуты
app.use('/api/recipes', recipesRouter);
app.use('/api/ingredients', ingredientsRouter);

// 404 для неизвестных api-путей
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'эндпоинт не найден' });
});

// единый обработчик ошибок (400/404/500 отдают роуты, сюда попадают непредвиденные)
app.use((err, req, res, next) => {
  console.error('server error:', err);
  res.status(500).json({ error: 'внутренняя ошибка сервера' });
});

// запуск сервера
app.listen(PORT, () => {
  console.log(`сервер запущен: http://localhost:${PORT}`);
});