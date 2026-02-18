# CRM Web para Buffet de Eventos

Sistema CRM com foco em gestão de leads/eventos por fases (Kanban), cadastro de funcionários e vínculo de funcionários por evento.

## Stack utilizada

- **Frontend**: HTML, CSS, Bootstrap 5 (CDN)
- **JavaScript**: ES6 Modules (sem bundler)
- **Backend/Persistência**: Node.js + Express + SQLite

## Estrutura de pastas

```text
/css/style.css
/js/
/images/
index.html
funcionarios.html
evento.html
/server/
```

## Funcionalidades implementadas

### 1) Kanban de Eventos

- Colunas por fase: Novo Lead, Orçamento Enviado, Negociação, Fechado, Executado, Cancelado.
- Cards com:
  - Contratante
  - Data/hora
  - Tipo de evento
  - Nº convidados
  - Total a receber
- Recursos:
  - Criar/editar/excluir evento
  - Drag and drop entre colunas
  - Busca por contratante/telefone/tipo/data
  - Filtro por status

### 2) Cadastro de Funcionários (CRUD)

- Tela `funcionarios.html` com formulário + tabela
- Busca por nome/bairro/telefone
- Edição e remoção
- Validações:
  - Nome obrigatório
  - CPF obrigatório (11 dígitos)
  - Telefone obrigatório

### 3) Cadastro de Eventos (CRUD)

- Tela `evento.html` para criar/editar
- Campos conforme solicitado
- Cálculo automático e somente leitura de **Total a Receber**
- Vínculo de funcionários no evento (N:N) com adicionar/remover persistente

### 4) Regras de cálculo

- `total_receber = numero_convidados * valor_por_pessoa`
- Formatação em BRL com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`
- Tratamento de valores numéricos inválidos e negativos

## Modelo de dados (SQLite)

### `funcionarios`
- id (PK)
- nome
- bairro
- rg
- cpf
- telefone
- created_at

### `eventos`
- id (PK)
- tipo_evento
- contratante
- telefone_contratante
- data_hora
- endereco
- numero_convidados
- valor_por_pessoa
- total_receber
- status
- created_at

### `eventos_funcionarios`
- id (PK)
- evento_id (FK)
- funcionario_id (FK)
- constraint UNIQUE(evento_id, funcionario_id)

## Como rodar

### 1) Subir backend

```bash
cd server
npm install
npm run dev
```

A API ficará em `http://localhost:3000`.

### 2) Abrir frontend

Opção simples:
- Abrir `index.html` diretamente no navegador.

Opção recomendada (servidor estático):
```bash
python3 -m http.server 5500
```
Depois acesse: `http://localhost:5500`.

> Caso rode backend em outra URL/porta, ajuste `js/config/api.js`.

## Endpoints da API

- `GET /funcionarios`
- `POST /funcionarios`
- `PUT /funcionarios/:id`
- `DELETE /funcionarios/:id`
- `GET /eventos`
- `GET /eventos/:id`
- `POST /eventos`
- `PUT /eventos/:id`
- `PATCH /eventos/:id/status`
- `DELETE /eventos/:id`
- `GET /eventos/:id/funcionarios`
- `POST /eventos/:id/funcionarios`
- `DELETE /eventos/:id/funcionarios/:funcionarioId`

## Decisões de implementação

- Foi escolhida a opção **Node + Express + SQLite** para facilitar execução local sem dependências externas.
- O schema é auto-criado no boot do servidor para simplificar setup.
- O frontend foi dividido em módulos por domínio (`services`, `pages`, `config`) visando clareza.
