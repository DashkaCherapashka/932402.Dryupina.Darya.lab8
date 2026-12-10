// обёртка над fetch для api
const API_BASE = '/api';

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  // 204 no content — тело пустое
  if (res.status === 204) return null;

  let data = null;
  try { data = await res.json(); } catch (_) { /* тело не json */ }

  if (!res.ok) {
    const message =
      (data && data.error) ||
      `ошибка ${res.status}: ${res.statusText || 'неизвестная ошибка'}`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return data;
}

const api = {
  // рецепты
  listRecipes: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.difficulty) qs.set('difficulty', params.difficulty);
    if (params.maxTime)    qs.set('maxTime', params.maxTime);
    const query = qs.toString();
    return apiRequest(`${API_BASE}/recipes${query ? '?' + query : ''}`);
  },
  getRecipe:    (id)       => apiRequest(`${API_BASE}/recipes/${id}`),
  createRecipe: (payload)  => apiRequest(`${API_BASE}/recipes`, { method: 'POST', body: JSON.stringify(payload) }),
  updateRecipe: (id, data) => apiRequest(`${API_BASE}/recipes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRecipe: (id)       => apiRequest(`${API_BASE}/recipes/${id}`, { method: 'DELETE' }),

  // ингредиенты
  addIngredient:    (recipeId, payload) =>
    apiRequest(`${API_BASE}/recipes/${recipeId}/ingredients`, { method: 'POST', body: JSON.stringify(payload) }),
  updateIngredient: (id, payload) =>
    apiRequest(`${API_BASE}/ingredients/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteIngredient: (id) =>
    apiRequest(`${API_BASE}/ingredients/${id}`, { method: 'DELETE' }),
};