import { eventosService } from '../services/eventosService.js';
import { KANBAN_STATUS, formatarMoeda, mostrarAlerta } from '../utils.js';

const kanban = document.getElementById('kanban');
const buscaInput = document.getElementById('busca-eventos');
const filtroStatus = document.getElementById('filtro-status');
const alertContainer = document.getElementById('alert-container');
let eventos = [];

function formatarDataHora(dataIso) {
  const data = new Date(dataIso);
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(data);
}

function cardTemplate(evento) {
  return `
    <article class="card shadow-sm mb-3 kanban-card" draggable="true" data-id="${evento.id}">
      <div class="card-body">
        <h6 class="card-title mb-1">${evento.contratante}</h6>
        <p class="small text-muted mb-2">${evento.tipo_evento}</p>
        <ul class="list-unstyled small mb-3">
          <li><strong>Data:</strong> ${formatarDataHora(evento.data_hora)}</li>
          <li><strong>Convidados:</strong> ${evento.numero_convidados}</li>
          <li><strong>Total:</strong> ${formatarMoeda(evento.total_receber)}</li>
        </ul>
        <div class="d-flex gap-2">
          <a href="evento.html?id=${evento.id}" class="btn btn-sm btn-outline-primary">Editar</a>
          <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${evento.id}">Excluir</button>
        </div>
      </div>
    </article>
  `;
}

function renderizarKanban() {
  kanban.innerHTML = KANBAN_STATUS.map(
    (status) => `
      <section class="kanban-coluna" data-status="${status}">
        <header class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="mb-0">${status}</h5>
          <span class="badge text-bg-secondary">${eventos.filter((e) => e.status === status).length}</span>
        </header>
        <div class="kanban-dropzone" data-status="${status}">
          ${eventos.filter((e) => e.status === status).map(cardTemplate).join('') || '<p class="text-muted small">Sem eventos</p>'}
        </div>
      </section>
    `,
  ).join('');
}

async function carregarEventos() {
  try {
    eventos = await eventosService.listar({
      q: buscaInput.value.trim(),
      status: filtroStatus.value,
    });
    renderizarKanban();
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
}

filtroStatus.innerHTML = '<option value="">Todos os status</option>';
KANBAN_STATUS.forEach((status) => {
  filtroStatus.innerHTML += `<option value="${status}">${status}</option>`;
});

buscaInput.addEventListener('input', carregarEventos);
filtroStatus.addEventListener('change', carregarEventos);

kanban.addEventListener('dragstart', (event) => {
  const card = event.target.closest('.kanban-card');
  if (!card) return;
  event.dataTransfer.setData('text/plain', card.dataset.id);
});

kanban.addEventListener('dragover', (event) => {
  if (event.target.closest('.kanban-dropzone')) {
    event.preventDefault();
  }
});

kanban.addEventListener('drop', async (event) => {
  const dropzone = event.target.closest('.kanban-dropzone');
  if (!dropzone) return;

  event.preventDefault();
  const eventoId = event.dataTransfer.getData('text/plain');
  const novoStatus = dropzone.dataset.status;

  try {
    await eventosService.atualizarStatus(eventoId, novoStatus);
    await carregarEventos();
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
});

kanban.addEventListener('click', async (event) => {
  const botao = event.target.closest('button[data-acao="excluir"]');
  if (!botao) return;

  const confirmou = window.confirm('Deseja realmente excluir este evento?');
  if (!confirmou) return;

  try {
    await eventosService.remover(botao.dataset.id);
    mostrarAlerta(alertContainer, 'Evento removido com sucesso.');
    await carregarEventos();
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
});

carregarEventos();
