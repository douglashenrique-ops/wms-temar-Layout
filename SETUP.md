# WMS Digital TEMAR — Guia de Instalação e Deploy

## O que você vai precisar (tudo gratuito)

1. **Node.js** — motor que roda o sistema no seu computador
2. **GitHub** — onde o código fica guardado
3. **Neon** — banco de dados PostgreSQL grátis na nuvem
4. **Vercel** — onde o sistema fica publicado na internet

---

## PASSO 1 — Instalar o Node.js

1. Acesse: https://nodejs.org
2. Baixe a versão **LTS** (recomendada) — ex: 20.x
3. Instale normalmente (Next, Next, Next...)
4. Para verificar: abra o CMD e digite `node --version`
   - Deve aparecer algo como `v20.11.0`

---

## PASSO 2 — Criar conta no GitHub

1. Acesse: https://github.com/signup
2. Crie sua conta gratuita
3. Crie um novo repositório chamado `wms-temar` (marque como **Público** ou **Privado**)
4. Copie a URL do repositório (ex: `https://github.com/seu-usuario/wms-temar`)

---

## PASSO 3 — Enviar o projeto para o GitHub

Abra o **Prompt de Comando** (CMD) dentro da pasta `wms-temar` e execute:

```
cd "C:\Users\d.henrique\Desktop\Layout Digital\wms-temar"
npm install
git init
git add .
git commit -m "WMS TEMAR — versão inicial"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/wms-temar.git
git push -u origin main
```

---

## PASSO 4 — Criar banco de dados no Neon (grátis)

1. Acesse: https://neon.tech
2. Clique em **Sign Up** → entre com sua conta Google ou GitHub
3. Clique em **Create Project**
4. Nome: `wms-temar` → Região: `South America (São Paulo)`
5. Após criar, vá em **Connection Details**
6. Copie a string de conexão — vai parecer com:
   ```
   postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require
   ```
7. Guarde esse texto — você vai usar no próximo passo

---

## PASSO 5 — Fazer o deploy no Vercel (grátis)

1. Acesse: https://vercel.com
2. Clique em **Sign Up** → entre com sua conta GitHub
3. Clique em **New Project** → Selecione o repositório `wms-temar`
4. Antes de clicar em Deploy, vá em **Environment Variables** e adicione:
   - **Nome:** `DATABASE_URL`
   - **Valor:** a string de conexão do Neon (Passo 4, item 6)
5. Clique em **Deploy**
6. Aguarde ~2 minutos → o Vercel vai fornecer uma URL do tipo:
   ```
   https://wms-temar-seu-usuario.vercel.app
   ```

---

## PASSO 6 — Inicializar o banco de dados

Após o deploy, abra essa URL no navegador e o sistema já vai criar
todos os 376 endereços automaticamente na primeira vez que carregar!

Se quiser verificar: acesse `https://sua-url.vercel.app/api/seed`
com método POST (ou simplesmente carregue a página principal).

---

## Usando localmente (sem internet / para testar)

1. Na pasta `wms-temar`, crie um arquivo `.env.local` com:
   ```
   DATABASE_URL=postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require
   ```
2. No CMD, dentro da pasta:
   ```
   npm install
   npx prisma db push
   npm run dev
   ```
3. Abra: http://localhost:3000

---

## Funcionalidades disponíveis

| Funcionalidade | Status |
|---|---|
| Mapa visual do armazém (SVG interativo) | ✅ |
| 376 endereços reais do Excel | ✅ |
| Clique em posição → painel de detalhes | ✅ |
| Alocar produto em posição | ✅ |
| Drag & Drop para transferir produto | ✅ |
| Mapa de calor por ocupação | ✅ |
| Filtros: zona, status, embalagem, busca | ✅ |
| KPIs: total, ocupação, capacidade | ✅ |
| Analytics por zona, embalagem, tipo | ✅ |
| Histórico de movimentações | ✅ |
| Importar alocações via CSV | ✅ |
| Exportar relatório CSV | ✅ |
| Bloquear posição | ✅ |
| Excluir posição | ✅ |
| Criar novo produto no momento da alocação | ✅ |
| Banco de dados real (PostgreSQL) | ✅ |

---

## Dúvidas?

Formato do CSV para importação:
```
ENDEREÇO,PRODUTO,SKU,EMBALAGEM,TIPO,QTDE
PA001,Skol 350ml,SK350,LATA,CERVEJA,13
PA002,Brahma 600ml,BRM600,PET,CERVEJA,6
PK039,Guaraná 2L,GUA2L,PET,REFRIGERANTE,13
```
