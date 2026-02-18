// Fases do Kanban editáveis em um único lugar do frontend.
export const KANBAN_STATUS = [
  'Novo Lead',
  'Orçamento Enviado',
  'Negociação',
  'Fechado',
  'Executado',
  'Cancelado',
];

export const TIPOS_EVENTO = [
  'Casamento',
  'Corporativo',
  'Aniversário',
  'Coffee Break',
  'Confraternização',
  'Outro',
];

export function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(valor || 0));
}

export function toDatetimeLocal(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
}

export function mostrarAlerta(container, mensagem, tipo = 'success') {
  container.innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensagem}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>
    </div>
  `;
}
