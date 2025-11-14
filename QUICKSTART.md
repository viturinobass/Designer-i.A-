# 🚀 QuickStart - CreatorMind PRO

Guia rápido para colocar o CreatorMind PRO rodando em 5 minutos!

## ⚡ Instalação Rápida

### 1. Pré-requisitos

- Node.js 18+ instalado
- PostgreSQL rodando
- (Opcional) Chave da OpenAI para DALL-E

### 2. Setup Backend

```bash
# Entrar na pasta backend
cd backend

# Instalar dependências
npm install

# Já existe um arquivo .env configurado
# Edite-o se necessário (principalmente DATABASE_URL e OPENAI_API_KEY)

# Criar o banco de dados
createdb creatormind_pro

# Rodar migrations
npx prisma migrate dev --name init

# Iniciar servidor
npm run dev
```

✅ Backend rodando em `http://localhost:3001`

### 3. Setup Frontend

```bash
# Em outro terminal, entrar na pasta frontend
cd frontend

# Instalar dependências
npm install

# Já existe um arquivo .env configurado

# Iniciar frontend
npm run dev
```

✅ Frontend rodando em `http://localhost:3000`

## 🎯 Primeiro Uso

1. Abra `http://localhost:3000`
2. Clique em **"Cadastre-se"**
3. Preencha: Nome, Email, Senha
4. Você será redirecionado para o Dashboard
5. Clique em **"Gerar Conteúdo"** no menu lateral
6. Preencha o tópico: "Dicas de produtividade para trabalho remoto"
7. Clique em **"Gerar Conteúdo"**
8. Aguarde 10-15 segundos
9. Veja seu conteúdo gerado!

## 🔑 APIs Necessárias

### OpenAI (DALL-E) - Recomendado

1. Crie conta em https://platform.openai.com
2. Gere uma API key em https://platform.openai.com/api-keys
3. Adicione no `backend/.env`:
   ```
   OPENAI_API_KEY=sk-proj-seu-key-aqui
   ```

### Stability AI (Stable Diffusion) - Opcional

1. Crie conta em https://platform.stability.ai
2. Gere uma API key
3. Adicione no `backend/.env`:
   ```
   STABILITY_API_KEY=sk-seu-key-aqui
   ```

## 🐛 Problemas Comuns

### Erro: "Port 3001 already in use"

```bash
# Mate o processo na porta 3001
lsof -ti:3001 | xargs kill -9
```

### Erro: "Database connection failed"

```bash
# Verifique se PostgreSQL está rodando
psql -U postgres

# Ou inicie o PostgreSQL
brew services start postgresql  # macOS
sudo service postgresql start   # Linux
```

### Erro: "Prisma Client is not generated"

```bash
cd backend
npx prisma generate
```

### Modo Mock (Sem API Keys)

Se você não tiver chaves de API, o sistema funcionará em **modo mock**:

- Imagens serão geradas com gradientes e texto
- Legendas serão geradas com templates
- Todas as funcionalidades estarão disponíveis

Para ativar, basta não configurar as chaves de API.

## 📦 Scripts Úteis

### Backend

```bash
npm run dev        # Desenvolvimento com hot-reload
npm start          # Produção
npm run migrate    # Rodar migrations
npm run studio     # Abrir Prisma Studio (visualizar DB)
```

### Frontend

```bash
npm run dev        # Desenvolvimento
npm run build      # Build para produção
npm run preview    # Preview da build
```

## 🎨 Funcionalidades Principais

### 1. Gerar Conteúdo
- Menu: "Gerar Conteúdo"
- Insira um tópico
- Escolha formato (Post, Story, Reel)
- Clique em "Gerar"

### 2. Criar Identidade Visual
- Menu: "Identidade Visual"
- Clique em "Nova Identidade"
- Faça upload do logo
- O sistema detecta automaticamente cores e estilo

### 3. Calendário Mensal
- Menu: "Calendário"
- Clique em "Novo Calendário"
- Escolha mês, ano e posts por semana
- O sistema gera 12-30 posts automaticamente

### 4. Biblioteca
- Menu: "Biblioteca"
- Veja todos os conteúdos criados
- Busque por palavra-chave
- Baixe ou edite conteúdos

## 🚀 Próximos Passos

1. **Configure sua Identidade Visual**
   - Isso garante que todo conteúdo siga seu branding

2. **Gere um Calendário Mensal**
   - Tenha 1 mês de conteúdo pronto

3. **Explore o Editor Visual**
   - Ajuste as artes geradas

4. **Upgrade para PRO**
   - Gere vídeos, mais conteúdos, multi-clientes

## 💡 Dicas

- Use tópicos específicos: "5 dicas de X para Y" funciona melhor que "Marketing"
- Configure a identidade visual primeiro para resultados consistentes
- Experimente diferentes providers de imagem (DALL-E, Stable Diffusion)
- Gere variações de posts que funcionaram bem

## 📚 Documentação Completa

Veja [README.md](README.md) para documentação completa da API e arquitetura.

---

**Precisa de ajuda?** Abra uma issue no GitHub!
