# 📱 Guia de Deploy - Gestão HE ASA

## ✨ O que vai ter:
- ✅ Link público para aceder pela web (ex: `gestao-he-asa.vercel.app`)
- ✅ Funciona como app no telemóvel (pode instalar no home screen)
- ✅ **Auto-grava os dados localmente** — não perde nada
- ✅ Funciona offline
- ✅ Completamente grátis

---

## 🚀 Passos para fazer deploy (5 minutos)

### **1. Preparar os ficheiros**

Tem estes ficheiros na pasta `/mnt/user-data/outputs/`:
```
├── App.jsx
├── package.json
├── .gitignore
└── public/
    ├── index.html
    └── manifest.json
```

Copie TUDO para uma pasta no seu computador. Ex: `C:\gestao-he-asa\`

Dentro dessa pasta crie:
```
gestao-he-asa/
├── src/
│   └── App.jsx (aqui vai o ficheiro App.jsx)
│   └── index.js (crie este com o código abaixo)
├── public/
│   ├── index.html
│   └── manifest.json
├── package.json
└── .gitignore
```

**Ficheiro `src/index.js` — crie com isto:**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

### **2. Instalar Node.js (se não tiver)**

Vai a https://nodejs.org/ e instala a versão LTS. Depois confirma:

```bash
node --version
npm --version
```

---

### **3. Instalar dependências**

Abre terminal na pasta `gestao-he-asa/` e corre:

```bash
npm install
```

Isto vai criar a pasta `node_modules/`.

---

### **4. Testar localmente (opcional)**

Para ver funcionar no seu computador:

```bash
npm start
```

Abre `http://localhost:3000` no navegador. Deve ver a app.

Para parar, prima `Ctrl + C` no terminal.

---

### **5. Deploy no Vercel (grátis)**

#### **Opção A: Com GitHub (recomendado)**

1. Crie conta em https://github.com (grátis, 30 segundos)
2. Crie um repositório chamado `gestao-he-asa`
3. No seu computador, na pasta `gestao-he-asa/`, abra terminal e corra:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/seu-utilizador/gestao-he-asa.git
git push -u origin main
```

(Substitua `seu-utilizador` pelo seu nome de utilizador GitHub)

4. Vá a https://vercel.com e faça login com GitHub
5. Clique em "New Project" → "Import Git Repository"
6. Procure `gestao-he-asa`
7. Clique "Deploy"

**Pronto!** Em 30 segundos tem o link público. Ex: `gestao-he-asa.vercel.app`

---

#### **Opção B: Sem GitHub (mais rápido)**

1. Instale Vercel CLI:
```bash
npm install -g vercel
```

2. Na pasta `gestao-he-asa/`, corra:
```bash
vercel
```

3. Responda às perguntas (todos `y` ou Enter)

**Pronto!** Recebe o link direto.

---

## 📲 Como usar no telemóvel

### **Android:**
1. Abra o link (ex: `gestao-he-asa.vercel.app`) no Chrome
2. Menu (⋮) → "Instalar app"
3. Aparece no seu home screen como app nativa

### **iOS (iPhone):**
1. Abra o link no Safari
2. Clique no ícone "Partilhar" → "Adicionar à home screen"
3. Aparece como app

---

## 💾 Como funcionam os dados

- ✅ Cada vez que escreve algo, **grava automaticamente** no telemóvel
- ✅ Se desligar a internet, **continua a funcionar**
- ✅ Os dados ficam **seguros e privados** no seu dispositivo (não vão para servidor)
- ✅ Se desinstalar a app, **os dados mantêm-se**

---

## 🔄 Atualizar a app depois

Se quiser fazer mudanças:

1. Edita os ficheiros locais (Ex: `App.jsx`)
2. Testa com `npm start`
3. Quando está tudo bem:
   - Se usou GitHub: `git add . → git commit -m "..." → git push`
   - Se usou Vercel CLI: `vercel --prod`

O site atualiza automaticamente em 30 segundos.

---

## ❓ Dúvidas?

Se algo não correr bem:
- Confirme que tem Node.js instalado: `node --version`
- Confirme que está na pasta correcta: `dir` ou `ls`
- Leia as mensagens de erro no terminal — normalmente dizem o que está errado

**Qualquer problema, diga!** 👍

---

## 📝 Resumo rápido

| Passo | O que fazer |
|-------|-----------|
| 1️⃣ Organize ficheiros | Copie para pasta `gestao-he-asa/` |
| 2️⃣ Instale Node.js | https://nodejs.org/ |
| 3️⃣ `npm install` | Na pasta, terminal |
| 4️⃣ (Opcional) `npm start` | Testa localmente |
| 5️⃣ Deploy | GitHub + Vercel OU Vercel CLI |
| ✅ Pronto! | Tem link público e app funcional |

---

**Boa sorte! 🚀**
