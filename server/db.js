// подключение к sqlite и инициализация схемы
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// папка data/ для файла бд
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'recipes.db');
const db = new Database(dbPath);

// включаем внешние ключи
db.pragma('foreign_keys = ON');

// выполняем schema.sql при старте
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

// засеваем тестовыми данными, только если таблица пуста
const count = db.prepare('SELECT COUNT(*) AS c FROM recipes').get().c;
if (count === 0) {
  const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
  db.exec(seed);
  console.log('база заполнена тестовыми данными');
}

console.log('sqlite подключена:', dbPath);
module.exports = db;