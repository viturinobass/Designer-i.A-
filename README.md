# 🚀 CreatorMind PRO

![CreatorMind PRO](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

**A plataforma mais avançada de criação automática de conteúdo para designers, social medias e empresas.**

CreatorMind PRO une inteligência artificial de ponta com ferramentas profissionais para criar conteúdo visual e textual de alta qualidade em segundos.

---

## ✨ Funcionalidades

### 🎨 Geração de Conteúdo com IA
- **Imagens Reais**: Gera artes profissionais via DALL-E 3, Stable Diffusion XL ou Leonardo.ai
- **Múltiplos Formatos**: 1080x1080 (feed), 1080x1350 (retrato), 1080x1920 (stories/reels)
- **Legendas Inteligentes**: Criação automática de textos engajadores
- **Hashtags Otimizadas**: 10-15 hashtags relevantes por post
- **Variações Automáticas**: Gera múltiplas versões do mesmo conteúdo

### 🎬 Geração de Vídeos
- Vídeos curtos para Reels/TikTok/Stories
- Texto animado com múltiplas animações
- Backgrounds customizáveis
- Exportação em MP4

### 📅 Calendário Automático
- Gera calendários mensais completos (12-30 posts)
- Distribuição inteligente de conteúdo
- Datas comemorativas automáticas
- Planejamento de reels e stories

### 🎨 Identidade Visual Inteligente
- **Análise Automática**: Extrai DNA visual de logos e imagens
- **Detecção de Cores**: Identifica paletas de cores predominantes
- **Estilo Visual**: Detecta automaticamente o estilo da marca
- **Personalidade da Marca**: Analisa e aplica características únicas
- **Aplicação Consistente**: Usa a identidade em todas as gerações

### 🖼️ Editor Visual
- Editor estilo Canva com Fabric.js
- Camadas e elementos editáveis
- Exportação em alta qualidade
- Melhorias automáticas via IA

### 💼 Multi-Cliente e Multi-Usuário
- Gerenciamento de múltiplos clientes
- Sistema de permissões
- Biblioteca organizada por cliente

### 💳 Sistema de Assinatura
- **FREE**: 10 gerações/mês
- **BASIC**: 50 gerações/mês + vídeos
- **PRO**: 200 gerações/mês + recursos avançados
- **AGENCY**: Ilimitado + multi-clientes

---

## 🏗️ Arquitetura do Sistema

```
CreatorMind PRO/
├── backend/           # Node.js + Express + Prisma
│   ├── src/
│   │   ├── api/      # Rotas da API REST
│   │   ├── services/ # Serviços de IA e lógica de negócio
│   │   ├── middleware/ # Autenticação e validação
│   │   ├── config/   # Configurações
│   │   └── utils/    # Utilitários
│   └── prisma/       # Schema do banco de dados
│
├── frontend/         # React + Tailwind + Zustand
│   ├── src/
│   │   ├── pages/    # Páginas da aplicação
│   │   ├── components/ # Componentes reutilizáveis
│   │   ├── store/    # Gerenciamento de estado (Zustand)
│   │   ├── utils/    # Utilitários e API client
│   │   └── editor/   # Editor visual (Fabric.js)
│
└── documentation/    # Documentação adicional
```

### Stack Tecnológico

**Backend:**
- Node.js 18+
- Express.js
- Prisma ORM
- PostgreSQL
- JWT Authentication
- OpenAI API (DALL-E 3)
- Stability AI API (Stable Diffusion XL)
- Sharp (processamento de imagens)
- Canvas (geração de vídeos)

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- Zustand (state management)
- React Router
- Axios
- Fabric.js (editor visual)
- Lucide React (ícones)
- React Hot Toast (notificações)

---

## 🚀 Instalação e Configuração

### Pré-requisitos

- Node.js 18+ e npm
- PostgreSQL 14+
- Chaves de API:
  - OpenAI API Key (para DALL-E)
  - Stability AI API Key (para Stable Diffusion)
  - Leonardo.ai API Key (opcional)

### 1. Clone o Repositório

```bash
git clone https://github.com/seu-usuario/creatormind-pro.git
cd creatormind-pro
```

### 2. Configuração do Backend

```bash
cd backend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env

# Editar .env com suas credenciais
# nano .env ou code .env
```

**Variáveis de ambiente obrigatórias:**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/creatormind_pro"
JWT_SECRET="seu-secret-super-seguro"
OPENAI_API_KEY="sk-..."
STABILITY_API_KEY="sk-..."
```

**Configurar banco de dados:**

```bash
# Criar o banco
createdb creatormind_pro

# Rodar migrations
npx prisma migrate dev

# (Opcional) Abrir Prisma Studio
npx prisma studio
```

**Iniciar servidor:**

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

O backend estará rodando em `http://localhost:3001`

### 3. Configuração do Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
echo "VITE_API_URL=http://localhost:3001/api" > .env

# Iniciar frontend
npm run dev
```

O frontend estará rodando em `http://localhost:3000`

### 4. Primeiro Acesso

1. Acesse `http://localhost:3000`
2. Clique em "Cadastre-se"
3. Crie sua conta
4. Faça login
5. Configure sua primeira identidade visual
6. Comece a gerar conteúdo!

---

## 📡 API Reference

### Autenticação

#### POST `/api/auth/register`
Registra novo usuário

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Response:**
```json
{
  "success": true,
  "user": { "id": "...", "name": "João Silva", "email": "...", "plan": "FREE" },
  "token": "eyJhbG...",
  "refreshToken": "eyJhbG..."
}
```

#### POST `/api/auth/login`
Faz login

**Body:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

#### POST `/api/auth/refresh`
Renova token

**Body:**
```json
{
  "refreshToken": "eyJhbG..."
}
```

#### GET `/api/auth/me`
Retorna dados do usuário autenticado

**Headers:** `Authorization: Bearer <token>`

---

### Identidade Visual

#### POST `/api/identity/upload`
Cria identidade visual

**Headers:** `Authorization: Bearer <token>`

**Body (multipart/form-data ou JSON):**
```json
{
  "name": "Minha Marca",
  "logoBase64": "data:image/png;base64,...",
  "brandInfo": {
    "typography": "Inter",
    "toneOfVoice": "professional"
  }
}
```

**Response:**
```json
{
  "success": true,
  "identity": {
    "id": "...",
    "name": "Minha Marca",
    "primaryColors": ["#1a1a1a", "#ffffff", "#4a90e2"],
    "secondaryColors": ["#f5f5f5", "#e0e0e0"],
    "visualStyle": "modern",
    "brandPersonality": ["innovative", "professional"],
    "emotionTriggers": ["trust", "excitement"]
  }
}
```

#### GET `/api/identity`
Lista identidades do usuário

#### GET `/api/identity/:id`
Busca identidade específica

#### PUT `/api/identity/:id`
Atualiza identidade

#### DELETE `/api/identity/:id`
Remove identidade

---

### Geração de Conteúdo

#### POST `/api/content/generate`
Gera conteúdo completo (imagem + texto)

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "topic": "Dicas de marketing digital para pequenas empresas",
  "contentType": "POST",
  "identityId": "uuid-da-identidade",
  "format": "1080x1080",
  "imageProvider": "dall-e",
  "includeVideo": false
}
```

**Response:**
```json
{
  "success": true,
  "content": {
    "id": "...",
    "imageBase64": "iVBORw0KG...",
    "legend": "🚀 Marketing Digital para Pequenas Empresas...",
    "title": "Guia Completo de Marketing Digital",
    "hashtags": ["MarketingDigital", "Negocios", "Empreendedorismo"],
    "alternatives": [
      {"legend": "Alternativa 1...", "title": "Título 1"},
      {"legend": "Alternativa 2...", "title": "Título 2"}
    ],
    "colorPalette": ["#1a1a1a", "#ffffff"],
    "provider": "dall-e-3"
  }
}
```

#### POST `/api/content/variation`
Gera variações de um conteúdo

**Body:**
```json
{
  "contentId": "uuid-do-conteudo",
  "count": 3
}
```

#### POST `/api/content/improve`
Melhora um conteúdo existente

**Body:**
```json
{
  "contentId": "uuid-do-conteudo",
  "improvements": ["make it more engaging", "add call to action"]
}
```

#### GET `/api/content`
Lista conteúdos

**Query params:**
- `page` (default: 1)
- `limit` (default: 20)
- `type` (POST, STORY, REEL)
- `status` (DRAFT, PUBLISHED)
- `clientId`

#### GET `/api/content/:id`
Busca conteúdo específico

#### PUT `/api/content/:id`
Atualiza conteúdo

#### DELETE `/api/content/:id`
Remove conteúdo

---

### Calendário

#### POST `/api/calendar/generate`
Gera calendário mensal completo

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "month": 12,
  "year": 2024,
  "postsPerWeek": 3,
  "includeReels": true,
  "includeStories": true,
  "niche": "Marketing Digital",
  "topics": []
}
```

**Response:**
```json
{
  "success": true,
  "calendar": {
    "id": "...",
    "month": "2024-12",
    "monthName": "Dezembro",
    "year": 2024,
    "totalPosts": 15,
    "posts": [
      {
        "date": "2024-12-02",
        "type": "POST",
        "topic": "Dica prática sobre Marketing Digital",
        "legend": "...",
        "title": "...",
        "hashtags": ["..."],
        "imagePrompt": "..."
      }
    ],
    "breakdown": {
      "total": 15,
      "byType": { "POST": 12, "REEL": 3 },
      "byWeek": { "Week 1": 3, "Week 2": 3 }
    }
  }
}
```

#### GET `/api/calendar`
Lista calendários

**Query params:**
- `clientId`
- `year`

#### GET `/api/calendar/:id`
Busca calendário específico

#### DELETE `/api/calendar/:id`
Remove calendário

---

## 🎯 Fluxo de Uso

### 1. Configuração Inicial

```mermaid
graph LR
A[Registro] --> B[Login]
B --> C[Criar Identidade Visual]
C --> D[Upload de Logo]
D --> E[Análise Automática]
E --> F[DNA Visual Criado]
```

### 2. Geração de Conteúdo

```mermaid
graph TD
A[Escolher Tópico] --> B[Selecionar Identidade]
B --> C[Configurar Formato]
C --> D[Escolher Provider de IA]
D --> E[Gerar Conteúdo]
E --> F[IA Gera Imagem]
E --> G[IA Gera Texto]
F --> H[Aplicar Logo]
G --> H
H --> I[Resultado Final]
I --> J[Editar ou Exportar]
```

### 3. Calendário Mensal

```mermaid
graph LR
A[Definir Mês/Ano] --> B[Configurar Posts/Semana]
B --> C[Definir Nicho]
C --> D[Gerar Tópicos]
D --> E[Criar 15-30 Posts]
E --> F[Calendário Completo]
```

---

## 🧠 Arquitetura dos Serviços de IA

### Identity Analyzer

**Função:** Analisa imagens e extrai o "DNA visual" da marca

**Processo:**
1. Recebe logo/imagens
2. Extrai cores predominantes (RGB → HEX)
3. Analisa luminosidade e saturação
4. Detecta estilo visual (minimalist, modern, bold, etc)
5. Infere personalidade da marca
6. Determina gatilhos emocionais
7. Gera preferências de layout

**Output:**
```json
{
  "primaryColors": ["#1a1a1a", "#ffffff", "#4a90e2"],
  "secondaryColors": ["#f5f5f5", "#e0e0e0"],
  "typography": "Inter, sans-serif",
  "visualStyle": "modern",
  "toneOfVoice": "professional and friendly",
  "brandPersonality": ["innovative", "tech-savvy"],
  "emotionTriggers": ["trust", "innovation"],
  "layoutPreferences": {...}
}
```

### Image Generator

**Suporta 3 providers:**

**1. DALL-E 3 (OpenAI)**
- Melhor para: Artes comerciais limpas e profissionais
- Formatos: 1024x1024, 1024x1792, 1792x1024
- Tempo: ~10-15 segundos
- Custo: Médio

**2. Stable Diffusion XL (Stability AI)**
- Melhor para: Artes artísticas e criativas
- Formatos: Customizável (até 1024x1024 nativamente)
- Tempo: ~5-10 segundos
- Custo: Baixo
- Controles avançados: seed, CFG scale, negative prompt

**3. Leonardo.ai**
- Melhor para: Artes altamente estilizadas
- Formatos: Customizável
- Tempo: ~15-30 segundos
- Custo: Variável

**Processo de geração:**
1. Recebe prompt + identidade visual
2. Enriquece prompt com DNA visual
3. Envia para provider escolhido
4. Recebe imagem base64/URL
5. Redimensiona para formato desejado
6. Adiciona logo (canto inferior direito)
7. Exporta PNG final

### Content Generator

**Função:** Gera legendas, títulos e hashtags otimizados

**Modelo:** GPT-4 Turbo

**Processo:**
1. Recebe tópico + identidade + tipo de conteúdo
2. Constrói prompt contextualizado
3. Solicita JSON estruturado ao GPT-4
4. Retorna:
   - Legenda principal (150-300 chars)
   - Título chamativo
   - 10-15 hashtags relevantes
   - Hook de abertura
   - Call to Action
   - 2 alternativas

### Video Generator

**Função:** Cria vídeos curtos (5-15s) com texto animado

**Tecnologias:** Canvas, Sharp, (FFmpeg em produção)

**Animações disponíveis:**
- `fade-zoom`: Fade in/out com zoom suave
- `slide-left`: Desliza da esquerda
- `typewriter`: Efeito de digitação
- `bounce`: Pula verticalmente

**Processo:**
1. Gera frames (30 fps)
2. Aplica background (imagem ou gradiente)
3. Adiciona texto animado
4. Aplica efeitos de transição
5. (Em produção) Codifica com FFmpeg
6. Exporta MP4

### Calendar Generator

**Função:** Gera calendários mensais completos

**Inteligência:**
- Distribui posts uniformemente
- Considera dias da semana populares (Seg, Qua, Sex)
- Inclui datas comemorativas automaticamente
- Varia tipos de conteúdo (post, reel, story)
- Alterna entre categorias: educacional, engajamento, promocional, inspiracional

**Output:**
- 12-30 posts por mês
- Cada post inclui: data, tipo, tópico, legenda, hashtags, prompt de imagem
- Breakdown por semana e tipo

---

## 🔧 Configurações Avançadas

### Limites por Plano

```javascript
FREE: {
  imageLimit: 10,
  videoLimit: 0,
  postLimit: 10,
  clientsLimit: 1
}

BASIC: {
  imageLimit: 50,
  videoLimit: 10,
  postLimit: 50,
  clientsLimit: 3
}

PRO: {
  imageLimit: 200,
  videoLimit: 50,
  postLimit: 200,
  clientsLimit: 10
}

AGENCY: {
  imageLimit: -1, // ilimitado
  videoLimit: -1,
  postLimit: -1,
  clientsLimit: -1
}
```

### Providers de Imagem

Para configurar os providers, adicione as chaves no `.env`:

**OpenAI (DALL-E):**
```env
OPENAI_API_KEY=sk-proj-...
```
Obtenha em: https://platform.openai.com/api-keys

**Stability AI:**
```env
STABILITY_API_KEY=sk-...
```
Obtenha em: https://platform.stability.ai/

**Leonardo.ai:**
```env
LEONARDO_API_KEY=...
```
Obtenha em: https://app.leonardo.ai/settings

### Armazenamento

Por padrão, usa armazenamento local. Para usar cloud:

**Supabase:**
```env
STORAGE_TYPE=supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJhbG...
```

**AWS S3:**
```env
STORAGE_TYPE=s3
AWS_S3_BUCKET=creatormind-pro
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
```

---

## 🧪 Testes

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

---

## 🚢 Deploy

### Backend (Railway, Render, Fly.io)

```bash
# Build
cd backend
npm run build

# Variáveis de ambiente necessárias no serviço:
DATABASE_URL=postgresql://...
JWT_SECRET=...
OPENAI_API_KEY=...
STABILITY_API_KEY=...
NODE_ENV=production
```

### Frontend (Vercel, Netlify)

```bash
# Build
cd frontend
npm run build

# Variável de ambiente:
VITE_API_URL=https://api.creatormind.com/api
```

### Banco de Dados (Supabase, Neon, Railway)

1. Crie um banco PostgreSQL
2. Configure `DATABASE_URL`
3. Rode migrations: `npx prisma migrate deploy`

---

## 📚 Recursos Adicionais

- **OpenAI DALL-E Docs:** https://platform.openai.com/docs/guides/images
- **Stability AI Docs:** https://platform.stability.ai/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **React Docs:** https://react.dev
- **Tailwind Docs:** https://tailwindcss.com

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Add nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

---

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 👥 Suporte

- **Email:** suporte@creatormind.com
- **Discord:** https://discord.gg/creatormind
- **Documentação:** https://docs.creatormind.com

---

## 🎉 Agradecimentos

- OpenAI pela API do DALL-E
- Stability AI pelo Stable Diffusion
- Toda a comunidade open source

---

**Feito com ❤️ pela equipe CreatorMind**
