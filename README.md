# 🚀 DriveSync App

Interface desktop/web do ecossistema **DriveSync**, responsável por gerenciamento de arquivos, sincronização de drives e acompanhamento de tarefas em tempo real.

O projeto funciona como um explorador de arquivos moderno, permitindo:

- 📂 Navegação entre diretórios
- 🔄 Sincronização de arquivos
- 📥 Upload via drag & drop
- 📊 Acompanhamento de tasks em tempo real
- ⚡ Atualizações usando SSE (Server-Sent Events)
- 🧠 Persistência de tarefas em andamento
- 🎯 Interface inspirada no Windows Explorer

---

# 🛠️ Tecnologias

- ⚛️ React
- 🟦 TypeScript
- 🎨 TailwindCSS
- 🔌 Server-Sent Events (SSE)
- 🧠 Context API
- 💾 localStorage

---

# 📁 Estrutura do Projeto

```txt
src/
├── components/
│   ├── FileExplorer
│       └── Item
│   ├── Header
│   └── PathNavigation
│
├── hooks/
│   ├── api.context.tsx
│   ├── modal.context.tsx
│   ├── notification.context.tsx
│   └── task-tracker.context.tsx
│
├── modal/
│   ├── LoadFolderModal
│   ├── SettingsModal
│   └── SyncModal
│
├── services/
│   ├── api/
│       ├── apiClient.ts
│       ├── compact.module.ts
│       ├── directories.module.ts
│       ├── drives.module.ts
│       ├── files.module.ts
│       ├── index.ts
│       └── sync.module.ts
│   └── notification.service.ts
│
└── App.tsx
```

---

# 🚀 Instalação

## Clone o projeto

```bash
git clone [<repo>](https://github.com/pablo-medeiros/drivesync-app.git)
```

## Instale as dependências

```bash
npm install
```

## Inicie o projeto

```bash
npm start
```

---

# 🔄 Sistema de Tasks

## Funcionalidades

- ✅ Reconexão automática
- ✅ Persistência em localStorage
- ✅ Atualização em tempo real
- ✅ Remoção automática ao finalizar
- ✅ Múltiplas tasks simultâneas

---

# 🧠 Sistema de Modais

Modais globais usando Context API.

## Recursos

- ✅ Fechar com ESC
- ✅ Fechar clicando fora
- ✅ Dimensão padrão global
- ✅ Scroll automático

---

# 📌 Roadmap

- [ ] Breadcrumb navegável
- [ ] Context menu (clique direito)
- [ ] Multi seleção
- [ ] Histórico de tarefas
- [ ] Preview de arquivos
- [ ] Tema claro/escuro
- [ ] Baixar arquivos do YouTube
- [ ] Converter formatos de arquivos de Mídia

---

# 📄 Licença

MIT

---

# 🔥 DriveSync

Um sistema moderno de sincronização e gerenciamento de arquivos para Pendrive em tempo real.
