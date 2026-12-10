// инициализация приложения и обработчики действий

document.addEventListener('DOMContentLoaded', () => {
  // первичная загрузка
  initFilters();
  applyFilters();

  // открыть форму нового рецепта
  document.getElementById('btn-add-recipe').addEventListener('click', () => {
    openRecipeEditor(null);
  });

  // отправка формы рецепта (создание или обновление)
  document.getElementById('recipe-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    clearRecipeErrors();

    const id = form.elements.id.value;
    const payload = {
      name: form.elements.name.value.trim(),
      difficulty: form.elements.difficulty.value,
      cooking_time: Number(form.elements.cooking_time.value),
    };

    // клиентская валидация (совпадает с серверной)
    let valid = true;
    if (payload.name.length < 2) {
      showFieldError('name', 'минимум 2 символа');
      valid = false;
    }
    if (!Number.isInteger(payload.cooking_time) || payload.cooking_time <= 0) {
      showFieldError('cooking_time', 'целое число больше 0');
      valid = false;
    }
    if (!valid) return;

    try {
      if (id) {
        await api.updateRecipe(id, payload);
        setStatus('рецепт обновлён');
      } else {
        await api.createRecipe(payload);
        setStatus('рецепт добавлен');
      }
      hideDialog(document.getElementById('recipe-dialog'));
      applyFilters();
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  // отправка формы ингредиента
  document.getElementById('ingredient-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const recipeId = Number(form.elements.recipe_id.value);
    const payload = {
      name: form.elements.name.value.trim(),
      quantity: Number(form.elements.quantity.value),
      unit: form.elements.unit.value.trim(),
    };

    // простая клиентская валидация
    if (!payload.name || !(payload.quantity > 0) || !payload.unit) {
      setStatus('заполните название, количество (>0) и единицу', true);
      return;
    }

    try {
      await api.addIngredient(recipeId, payload);
      form.reset();
      form.elements.recipe_id.value = recipeId;
      // перерисовать ингредиенты
      await openDetails(recipeId);
      setStatus('ингредиент добавлен');
    } catch (err) {
      setStatus(err.message, true);
    }
  });
});

// удаление рецепта с подтверждением
async function handleDeleteRecipe(recipe) {
  if (!confirm(`удалить рецепт «${recipe.name}»?`)) return;
  try {
    await api.deleteRecipe(recipe.id);
    setStatus('рецепт удалён');
    applyFilters();
  } catch (err) {
    setStatus(err.message, true);
  }
}

// редактирование ингредиента — простое inline-переименование через prompt
async function editIngredient(recipeId, ing) {
  const name = prompt('название ингредиента:', ing.name);
  if (name == null) return;

  const qtyRaw = prompt('количество (число > 0):', ing.quantity);
  if (qtyRaw == null) return;

  const unit = prompt('единица измерения:', ing.unit);
  if (unit == null) return;

  const quantity = Number(qtyRaw);
  try {
    await api.updateIngredient(ing.id, {
      name: name.trim(),
      quantity,
      unit: unit.trim(),
    });
    await openDetails(recipeId);
    setStatus('ингредиент обновлён');
  } catch (err) {
    setStatus(err.message, true);
  }
}

// удаление ингредиента
async function deleteIngredient(recipeId, ing) {
  if (!confirm(`удалить ингредиент «${ing.name}»?`)) return;
  try {
    await api.deleteIngredient(ing.id);
    await openDetails(recipeId);
    setStatus('ингредиент удалён');
  } catch (err) {
    setStatus(err.message, true);
  }
}