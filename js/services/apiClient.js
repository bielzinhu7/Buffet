import { API_BASE_URL } from '../config/api.js';

// Cliente HTTP simples para centralizar requests e tratamento de erro.
export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const mensagem = data.erro || data.erros?.join(' ') || 'Erro na requisição.';
    throw new Error(mensagem);
  }

  return data;
}
