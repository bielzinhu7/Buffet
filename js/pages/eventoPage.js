import { eventosService } from '../services/eventosService.js';
import { funcionariosService } from '../services/funcionariosService.js';
import { KANBAN_STATUS, TIPOS_EVENTO, formatarMoeda, mostrarAlerta, toDatetimeLocal } from '../utils.js';

const params = new URLSearchParams(window.location.search);
const eventoId = params.get('id');
const form = document.getElementById('evento-form');
const alertContainer = document.getElementById('alert-container');
const selectTipo = document.getElementById('tipo_evento');
const selectStatus = document.getElementById('status');
const selectFuncionario = document.getElementById('funcionario-select');
const vinculadosList = document.getElementById('funcionarios-vinculados');
const totalInput = document.getElementById('total_receber');

function popularSelects() {
  selectTipo.innerHTML = '<option value="">Selecione...</option>';
  TIPOS_EVENTO.forEach((tipo) => {
    selectTipo.innerHTML += `<option value="${tipo}">${tipo}</option>`;
  });

  selectStatus.innerHTML = KANBAN_STATUS.map((status) => `<option value="${status}">${status}</option>`).join('');
}

function calcularTotal() {
  const convidados = Math.max(0, Number(document.getElementById('numero_convidados').value) || 0);
  const valor = Math.max(0, Number(document.getElementById('valor_por_pessoa').value) || 0);
  totalInput.value = formatarMoeda(convidados * valor);
}

async function carregarFuncionariosSelect() {
  const funcionarios = await funcionariosService.listar();
  selectFuncionario.innerHTML = '<option value="">Selecione um funcionário...</option>';

  funcionarios.forEach((funcionario) => {
    selectFuncionario.innerHTML += `<option value="${funcionario.id}">${funcionario.nome} - ${funcionario.telefone}</option>`;
  });
}

async function carregarVinculados() {
  if (!eventoId) return;
  const vinculados = await eventosService.listarFuncionarios(eventoId);
  vinculadosList.innerHTML = vinculados
    .map(
      (f) => `
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <span>${f.nome} <small class="text-muted">(${f.telefone})</small></span>
        <button class="btn btn-sm btn-outline-danger" data-id="${f.id}">Remover</button>
      </li>
    `,
    )
    .join('');

  if (!vinculados.length) {
    vinculadosList.innerHTML = '<li class="list-group-item text-muted">Nenhum funcionário vinculado.</li>';
  }
}

async function carregarEvento() {
  if (!eventoId) return;

  const evento = await eventosService.buscarPorId(eventoId);
  document.getElementById('titulo-pagina').textContent = `Editar Evento #${evento.id}`;
  document.getElementById('tipo_evento').value = evento.tipo_evento;
  document.getElementById('contratante').value = evento.contratante;
  document.getElementById('telefone_contratante').value = evento.telefone_contratante || '';
  document.getElementById('data_hora').value = toDatetimeLocal(evento.data_hora);
  document.getElementById('endereco').value = evento.endereco || '';
  document.getElementById('numero_convidados').value = evento.numero_convidados;
  document.getElementById('valor_por_pessoa').value = evento.valor_por_pessoa;
  document.getElementById('status').value = evento.status;
  calcularTotal();
}

function payloadForm() {
  const numeroConvidados = Math.max(0, Number(document.getElementById('numero_convidados').value) || 0);
  const valorPorPessoa = Math.max(0, Number(document.getElementById('valor_por_pessoa').value) || 0);

  return {
    tipo_evento: document.getElementById('tipo_evento').value,
    contratante: document.getElementById('contratante').value.trim(),
    telefone_contratante: document.getElementById('telefone_contratante').value.trim(),
    data_hora: document.getElementById('data_hora').value,
    endereco: document.getElementById('endereco').value.trim(),
    numero_convidados: numeroConvidados,
    valor_por_pessoa: valorPorPessoa,
    status: document.getElementById('status').value,
  };
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    if (eventoId) {
      await eventosService.atualizar(eventoId, payloadForm());
      mostrarAlerta(alertContainer, 'Evento atualizado com sucesso.');
    } else {
      const criado = await eventosService.criar(payloadForm());
      mostrarAlerta(alertContainer, 'Evento criado com sucesso. Redirecionando para edição...');
      setTimeout(() => {
        window.location.href = `evento.html?id=${criado.id}`;
      }, 900);
    }
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
});

document.getElementById('numero_convidados').addEventListener('input', calcularTotal);
document.getElementById('valor_por_pessoa').addEventListener('input', calcularTotal);

document.getElementById('btn-adicionar-funcionario').addEventListener('click', async () => {
  const funcionarioId = Number(selectFuncionario.value);
  if (!eventoId) {
    mostrarAlerta(alertContainer, 'Salve o evento antes de vincular funcionários.', 'warning');
    return;
  }
  if (!funcionarioId) return;

  try {
    await eventosService.vincularFuncionario(eventoId, funcionarioId);
    await carregarVinculados();
    mostrarAlerta(alertContainer, 'Funcionário vinculado ao evento.');
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
});

vinculadosList.addEventListener('click', async (event) => {
  const botao = event.target.closest('button[data-id]');
  if (!botao || !eventoId) return;

  try {
    await eventosService.desvincularFuncionario(eventoId, botao.dataset.id);
    await carregarVinculados();
    mostrarAlerta(alertContainer, 'Funcionário removido do evento.');
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
});

popularSelects();
await carregarFuncionariosSelect();
await carregarEvento();
await carregarVinculados();
calcularTotal();
