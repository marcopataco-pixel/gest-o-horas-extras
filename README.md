# 📱 Gestão HE - App de Horas Extraordinárias ASA

App PWA completa para registar e acompanhar horas extraordinárias com **auto-gravação local** — funciona no telemóvel como app nativa.

## ✨ Características

✅ **Auto-gravação** — os dados são guardados automaticamente no telemóvel
✅ **Offline** — funciona sem internet
✅ **PWA** — instala como app no home screen (Android/iOS)
✅ **Privado** — todos os dados ficam no seu dispositivo (zero servidor)
✅ **Gratuito** — deploy grátis no Vercel
✅ **Responsivo** — otimizado para telemóvel

## 📊 Funcionalidades

- **Registo Diário**
  - Selector de turno (06h-14h ou 14h-22h)
  - Horas extraordinárias: 100%, 125%, 200%, 225%
  - Horas noturnas: 125%, 225%
  - Convocação urgente
  - Refeições e subsídios (ceia, tickets, etc)
  - Ausências (Baixa, Férias, etc)
  - Preview em tempo real

- **Resumo Mensal**
  - Total bruto e descontos
  - Breakdown completo de abonos
  - Estimativa de líquido

- **Histórico Anual**
  - Gráfico de líquido por mês
  - Totais anuais por categoria

- **Definições**
  - Todos os valores editáveis
  - Guardam automaticamente

## 🚀 Começar

### Desenvolvimento Local
```bash
npm install
npm start
```

### Deploy no Vercel
Ver `DEPLOY_GUIDE_PT.md` para instruções passo a passo.

## 📁 Estrutura

```
gestao-he-asa/
├── src/
│   ├── App.jsx          # App React
│   └── index.js         # Entry point
├── public/
│   ├── index.html       # HTML template
│   └── manifest.json    # PWA manifest
├── package.json         # Dependências
└── DEPLOY_GUIDE_PT.md   # Guia de deploy
```

## 💾 Armazenamento

Os dados são guardados em `localStorage`:
- Chave: `gesth_${ano}_${mês}` (cada mês)
- Chave: `gesth_cfg` (configurações)
- Sincroniza automaticamente com cada mudança

## 🛠 Stack

- React 18
- Vanilla CSS (inline)
- localStorage API
- PWA (manifest + offline)

## 📝 Dados Registados

Para **Marco Paulo Cavaco Pataco** - ASA (Abastecimento e Serviços de Aviação):
- Hora normal: 7,29 €
- Ceia: 6,40 €
- Refeição extra: 12,65 €
- Tickets refeição: 10,46 €
- Transporte (turno 06-14): 7,50 €
- Convocação urgente: 3h × 7,29 €

## 📱 Instalar no Telemóvel

### Android (Chrome)
Menu → "Instalar app"

### iOS (Safari)
"Partilhar" → "Adicionar à home screen"

## ⚠️ Disclaimer

Esta é uma aplicação de estimativa. Consulte sempre o recibo oficial da empresa para valores exactos.

## 📄 Licença

Uso pessoal. Desenvolvido para Marco Paulo Cavaco Pataco.

---

**Versão:** 1.0.0
**Data:** Maio 2026
