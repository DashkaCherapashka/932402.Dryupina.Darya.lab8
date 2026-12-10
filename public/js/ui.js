// рендер карточек и ингредиентов (без innerHTML с непроверенными данными)

const DIFFICULTY_LABELS = {
  easy:   'лёгкая',
  medium: 'средняя',
  hard:   'сложная',
};

// хелпер для создания dom-узлов
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class')        node.className = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v !== undefined && v !== null) {
      node.setAttribute(k, v);
    }
  }
  for (const c of children) {
    if (c == null) continue;
    node.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

// отрисовать список рецептов
function renderRecipes(recipes) {
  const container = document.getElementById('recipes-list');
  container.replaceChildren();

  if (!recipes.length) {
    container.append(el('p', { class: 'empty' }, 'рецептов пока нет. добавьте первый!'));
    return;
  }

  for (const r of recipes) {
    const card = el(
      'article',
      { class: 'recipe-card' },
      el('h3', {}, r.name),
      el('div', { class: 'meta' },
        el('span', { class: `badge ${r.difficulty}` }, DIFFICULTY_LABELS[r.difficulty] || r.difficulty),
        el('span', {}, `· ${r.cooking_time} мин`)
      ),
      el('div', { class: 'card-actions' },
        el('button', {
          class: 'btn btn-secondary btn-small',
          type: 'button',
          'aria-label': `открыть рецепт «${r.name}»`,
          onclick: () => openDetails(r.id),
        }, 'детали'),
        el('button', {
          class: 'btn btn-ghost btn-small',
          type: 'button',
          'aria-label': `редактировать рецепт «${r.name}»`,
          onclick: () => openRecipeEditor(r),
        }, 'изменить'),
        el('button', {
          class: 'btn btn-danger btn-small',
          type: 'button',
          'aria-label': `удалить рецепт «${r.name}»`,
          onclick: () => handleDeleteRecipe(r),
        }, 'удалить')
      )
    );
    container.append(card);
  }
}

// отрисовать ингредиенты рецепта
function renderIngredients(recipeId, ingredients) {
  const list = document.getElementById('ingredients-list');
  list.replaceChildren();

  if (!ingredients.length) {
    list.append(el('li', { class: 'muted' }, 'ингредиентов пока нет'));
    return;
  }

  for (const ing of ingredients) {
    const li = el(
      'li',
      {},
      el('span', {}, `${ing.name} — ${ing.quantity} ${ing.unit}`),
      el('span', { class: 'ingredient-actions' },
        el('button', {
          class: 'btn btn-ghost btn-small',
          type: 'button',
          'aria-label': `редактировать ингредиент «${ing.name}»`,
          onclick: () => editIngredient(recipeId, ing),
        }, '✎'),
        el('button', {
          class: 'btn btn-danger btn-small',
          type: 'button',
          'aria-label': `удалить ингредиент «${ing.name}»`,
          onclick: () => deleteIngredient(recipeId, ing),
        }, '✕')
      )
    );
    list.append(li);
  }
}

// показать сообщение в статус-строке
function setStatus(text, isError = false) {
  const s = document.getElementById('status');
  s.textContent = text || '';
  s.classList.toggle('error', Boolean(isError));
}