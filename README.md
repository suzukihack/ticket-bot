# 🎫 Nami Script — Bot de Tickets Discord

Bot completo de sistema de tickets para Discord usando **discord.js v14**.

---

## ✅ Requisitos

- Node.js v16.9.0 ou superior
- Uma conta de bot no [Discord Developer Portal](https://discord.com/developers/applications)

---

## 🚀 Como usar

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar o bot

```bash
npm start
```

O bot já está configurado com o TOKEN e CLIENT_ID no arquivo `bot.js`. Basta rodar e ele ficará online.

---

## 📋 Comandos disponíveis

| Comando | Descrição |
|---------|-----------|
| `/ticket` | Abre o painel de suporte com menu de categorias |
| `/adm` | Painel de administração (apenas admins) |

---

## 🎟️ Funcionalidades do Sistema de Tickets

- **Menu de categorias:** Suporte, Denúncia, Content Creator e Outros
- **Anti multi-ticket:** Impede que o usuário abra mais de um ticket ao mesmo tempo
- **Botão Assumir:** Permite que um membro da equipe assuma o ticket
- **Botão Fechar:** Solicita motivo antes de encerrar
- **Avaliação por estrelas:** Sistema de 1 a 5 estrelas após o fechamento
- **Canal deletado automaticamente** após a avaliação

---

## ⚙️ Painel Admin (`/adm`)

Disponível apenas para membros com permissão de **Administrador**.

- **ON/OFF** — Ativa ou desativa o sistema de tickets
- **Editar Tema** — Personaliza título, descrição, cor e rodapé do painel via modal

---

## 🖼️ Personalização

Edite as variáveis no bloco `CONFIG VISUAL` dentro do `bot.js`:

```js
let config = {
  titulo: "🎫 Central de Suporte",
  descricao: "...",
  cor: "#5865F2",
  imagem: "URL_DA_IMAGEM",
  rodape: "feito pela equipe nami script"
};
```

---

## 📁 Estrutura de arquivos

```
discord-bot/
├── bot.js        → Código principal do bot
├── package.json  → Dependências e scripts
└── README.md     → Este arquivo
```

---

**Feito pela equipe Nami Script** 🚀
