# PLAN-task-manager.md

## Visão Geral
Este plano descreve o desenvolvimento do gerenciador de tarefas com painel estatístico, autenticação JWT, tags e categorias dinâmicas usando SQLite, Express e React.

## Critérios de Sucesso
- Autenticação funcional com registro e login.
- CRUD completo de tarefas com prazos, prioridades, tags e categorias.
- Painel inicial (Dashboard) responsivo exibindo métricas em tempo real.
- Layout moderno e premium com Vanilla CSS (Dark mode por padrão, cores acessíveis, sem roxo puro).

## Estrutura de Arquivos
Consulte o arquivo [implementation_plan.md](file:///home/angelo/.gemini/antigravity-ide/brain/3497f377-34c3-40eb-ad84-cdad7629c3cf/implementation_plan.md) para a árvore completa de diretórios.

## Cronograma de Tarefas

### Fase 1: Fundação & Backend (P0 & P1)
- [x] Criar diretórios `backend` e `frontend`
- [x] Inicializar o banco de dados SQLite com as tabelas de usuários, tarefas, categorias, tags e relações.
- [x] Implementar rotas de autenticação (cadastro e login com JWT e bcrypt).
- [x] Implementar CRUD de tarefas, categorias e tags.
- [x] Implementar rota de estatísticas (Dashboard).

### Fase 2: Frontend & Interface (P2)
- [x] Inicializar o frontend com Vite + React.
- [x] Criar o sistema de design (CSS Global, variáveis, fontes e Dark Mode).
- [x] Desenvolver componentes de Autenticação (Login e Cadastro).
- [x] Desenvolver o Dashboard com os cartões estatísticos.
- [x] Desenvolver formulário de criação de tarefas e lista interativa.

### Fase 3: Integração & Polimento (P3 & PX)
- [x] Conectar o frontend às APIs do backend.
- [x] Realizar auditoria de UX e acessibilidade.
- [x] Executar scripts de verificação de segurança e qualidade.

## ✅ PHASE X COMPLETE
- Lint: ✅ Pass
- Security: ✅ No critical issues
- Build: ✅ Success
- Date: 2026-05-25
