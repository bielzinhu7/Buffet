import { funcionariosService } from '../services/funcionariosService.js';
import { mostrarAlerta } from '../utils.js';

const form = document.getElementById('funcionario-form');
const tabela = document.getElementById('funcionarios-tbody');
const buscaInput = document.getElementById('busca-funcionario');
const alertContainer = document.getElementById('alert-container');
const funcionarioIdInput = document.getElementById('funcionario-id');

function limparForm() {
  form.reset();
  funcionarioIdInput.value = '';
  document.getElementById('btn-salvar').textContent = 'Cadastrar';
}

function obterPayloadFormulario() {
  const cpf = document.getElementById('cpf').value.replace(/\D/g, '');
  return {
    nome: document.getElementById('nome').value.trim(),
    bairro: document.getElementById('bairro').value.trim(),
    rg: document.getElementById('rg').value.trim(),
    cpf,
    telefone: document.getElementById('telefone').value.trim(),
  };
}

async function carregarFuncionarios() {
  try {
    const dados = await funcionariosService.listar(buscaInput.value.trim());

    tabela.innerHTML = dados
      .map(
        (f) => `
      <tr>
        <td>${f.nome}</td>
        <td>${f.bairro || '-'}</td>
        <td>${f.rg || '-'}</td>
        <td>${f.cpf}</td>
        <td>${f.telefone}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary" data-acao="editar" data-id="${f.id}">Editar</button>
          <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${f.id}">Excluir</button>
        </td>
      </tr>
    `,
      )
      .join('');
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = obterPayloadFormulario();

  try {
    if (funcionarioIdInput.value) {
      await funcionariosService.atualizar(funcionarioIdInput.value, payload);
      mostrarAlerta(alertContainer, 'Funcionário atualizado com sucesso.');
    } else {
      await funcionariosService.criar(payload);
      mostrarAlerta(alertContainer, 'Funcionário cadastrado com sucesso.');
    }
    limparForm();
    await carregarFuncionarios();
  } catch (error) {
    mostrarAlerta(alertContainer, error.message, 'danger');
  }
});

buscaInput.addEventListener('input', carregarFuncionarios);

document.getElementById('btn-cancelar-edicao').addEventListener('click', limparForm);

tabela.addEventListener('click', async (event) => {
  const botao = event.target.closest('button');
  if (!botao) return;

  const id = botao.dataset.id;
  const acao = botao.dataset.acao;

  if (acao === 'excluir') {
    const confirmou = window.confirm('Tem certeza que deseja excluir este funcionário?');
    if (!confirmou) return;

    try {
      await funcionariosService.remover(id);
      mostrarAlerta(alertContainer, 'Funcionário removido com sucesso.');
      await carregarFuncionarios();
    } catch (error) {
      mostrarAlerta(alertContainer, error.message, 'danger');
    }
    return;
  }

  if (acao === 'editar') {
    const linha = botao.closest('tr').children;
    funcionarioIdInput.value = id;
    document.getElementById('nome').value = linha[0].textContent;
    document.getElementById('bairro').value = linha[1].textContent === '-' ? '' : linha[1].textContent;
    document.getElementById('rg').value = linha[2].textContent === '-' ? '' : linha[2].textContent;
    document.getElementById('cpf').value = linha[3].textContent;
    document.getElementById('telefone').value = linha[4].textContent;
    document.getElementById('btn-salvar').textContent = 'Atualizar';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

carregarFuncionarios();
