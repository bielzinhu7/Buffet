import { apiFetch } from './apiClient.js';

export const eventosService = {
  listar({ q = '', status = '' } = {}) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    const suffix = params.toString() ? `?${params.toString()}` : '';
    return apiFetch(`/eventos${suffix}`);
  },
  buscarPorId(id) {
    return apiFetch(`/eventos/${id}`);
  },
  criar(payload) {
    return apiFetch('/eventos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  atualizar(id, payload) {
    return apiFetch(`/eventos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  atualizarStatus(id, status) {
    return apiFetch(`/eventos/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
  remover(id) {
    return apiFetch(`/eventos/${id}`, { method: 'DELETE' });
  },
  listarFuncionarios(eventoId) {
    return apiFetch(`/eventos/${eventoId}/funcionarios`);
  },
  vincularFuncionario(eventoId, funcionarioId) {
    return apiFetch(`/eventos/${eventoId}/funcionarios`, {
      method: 'POST',
      body: JSON.stringify({ funcionario_id: funcionarioId }),
    });
  },
  desvincularFuncionario(eventoId, funcionarioId) {
    return apiFetch(`/eventos/${eventoId}/funcionarios/${funcionarioId}`, {
      method: 'DELETE',
    });
  },
};
