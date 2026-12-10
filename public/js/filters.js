// фильтрация по сложности и времени

function readFilters() {
  const difficulty = document.getElementById('filter-difficulty').value;
  const maxTimeRaw = document.getElementById('filter-max-time').value;
  const maxTime = maxTimeRaw ? Number(maxTimeRaw) : null;

  const params = {};
  if (difficulty) params.difficulty = difficulty;
  if (maxTime && Number.isInteger(maxTime) && maxTime > 0) params.maxTime = maxTime;
  return params;
}

// применить фильтры — перезагрузить список
async function applyFilters() {
  try {
    setStatus('загрузка…');
    const params = readFilters();
    const recipes = await api.listRecipes(params);
    renderRecipes(recipes);
    setStatus(recipes.length ? `найдено: ${recipes.length}` : 'ничего не найдено');
  } catch (err) {
    setStatus(err.message, true);
  }
}

// привязать обработчики к форме фильтров
function initFilters() {
  const form = document.getElementById('filter-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    applyFilters();
  });

  // сброс — очистить поля и перезагрузить
  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    setTimeout(applyFilters, 0);
  });
}