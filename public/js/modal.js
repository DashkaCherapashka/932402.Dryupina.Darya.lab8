// управление модальными окнами <dialog>

function showDialog(dialogEl) {
  if (typeof dialogEl.showModal === 'function') dialogEl.showModal();
  else dialogEl.setAttribute('open', '');
}

function hideDialog(dialogEl) {
  if (typeof dialogEl.close === 'function') dialogEl.close();
  else dialogEl.removeAttribute('open');
}

// открыть модалку добавления/редактирования рецепта
function openRecipeEditor(recipe = null) {
  const dialog = document.getElementById('recipe-dialog');
  const form = document.getElementById('recipe-form');
  const title = document.getElementById('recipe-dialog-title');

  form.reset();
  clearRecipeErrors();

  if (recipe) {
    title.textContent = 'редактировать рецепт';
    form.elements.id.value = recipe.id;
    form.elements.name.value = recipe.name;
    form.elements.difficulty.value = recipe.difficulty;
    form.elements.cooking_time.value = recipe.cooking_time;
  } else {
    title.textContent = 'новый рецепт';
    form.elements.id.value = '';
  }

  showDialog(dialog);
}

// открыть модалку с деталями рецепта и ингредиентами
async function openDetails(recipeId) {
  const dialog = document.getElementById('details-dialog');
  const title = document.getElementById('details-title');
  const meta = document.getElementById('details-meta');
  const ingForm = document.getElementById('ingredient-form');

  try {
    const recipe = await api.getRecipe(recipeId);

    title.textContent = recipe.name;
    meta.textContent =
      `${DIFFICULTY_LABELS[recipe.difficulty] || recipe.difficulty} · ${recipe.cooking_time} мин`;

    // скрытое поле recipe_id в форме добавления ингредиента
    ingForm.elements.recipe_id.value = recipe.id;
    ingForm.reset();
    ingForm.elements.recipe_id.value = recipe.id;

    renderIngredients(recipe.id, recipe.ingredients);
    showDialog(dialog);
  } catch (err) {
    setStatus(err.message, true);
  }
}

// очистить ошибки формы рецепта
function clearRecipeErrors() {
  document.querySelectorAll('#recipe-form .error').forEach((n) => (n.textContent = ''));
}

// показать ошибку под конкретным полем
function showFieldError(field, message) {
  const span = document.querySelector(`#recipe-form .error[data-error-for="${field}"]`);
  if (span) span.textContent = message;
}

// обработчик клика по оверлею и кнопкам закрытия
document.addEventListener('DOMContentLoaded', () => {
  // кнопки «закрыть/отмена»
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dialog = btn.closest('dialog');
      if (dialog) hideDialog(dialog);
    });
  });

  // клик по backdrop закрывает модалку
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) hideDialog(dialog);
    });
  });
});