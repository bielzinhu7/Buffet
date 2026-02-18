# Backend Node + Express + SQLite

Este backend expõe a API REST do CRM do Buffet e usa SQLite para persistência local.

## Requisitos

- Node.js 18+
- npm

## Como rodar

```bash
cd server
npm install
npm run dev
```

Servidor padrão: `http://localhost:3000`

## Endpoints principais

- `GET/POST/PUT/DELETE /funcionarios`
- `GET/POST/PUT/DELETE /eventos`
- `PATCH /eventos/:id/status`
- `GET /eventos/:id/funcionarios`
- `POST /eventos/:id/funcionarios`
- `DELETE /eventos/:id/funcionarios/:funcionarioId`

## Banco de dados

O arquivo SQLite (`buffet.db`) é criado automaticamente em `/server` na primeira execução.
