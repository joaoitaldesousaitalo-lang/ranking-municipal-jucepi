# Ranking Municipal | JUCEPI

Painel web estático para acompanhar os indicadores e o ranking dos municípios do Piauí. O projeto usa HTML, CSS e JavaScript nativos, sem etapa de compilação ou dependências de runtime.

## Estrutura

```text
.
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
├── data/
│   └── dados.json
├── index.html
└── README.md
```

## Executar localmente

Abra a pasta do projeto no VS Code e inicie o **Live Server** em `index.html` (porta configurada como `5501`).

É necessário usar um servidor HTTP local, pois o painel carrega `data/dados.json` com `fetch`; abrir o HTML diretamente como arquivo não permite esse carregamento em alguns navegadores.
