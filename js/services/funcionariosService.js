import { apiFetch } from './apiClient.js';

export const funcionariosService = {
  listar(q = '') {
    const search = q ? `?q=${encodeURIComponent(q)}` : '';
    return apiFetch(`/funcionarios${search}`);
  },
  criar(payload) {
    return apiFetch('/funcionarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  atualizar(id, payload) {
    return apiFetch(`/funcionarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  remover(id) {
    return apiFetch(`/funcionarios/${id}`, { method: 'DELETE' });
  },
};
