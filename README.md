@'
# 🐯 Mini Tigrinho (Simulador Web)

Simulador de caça-níqueis temático em arquivo único (`index.html`), usando **apenas moedas fictícias** (sem dinheiro real ou apostas).

## Funcionalidades
- Grade 3x3 com linhas horizontais e diagonais premiadas.
- Ajuste de aposta (`-50` / `+50`), **Modo Turbo** e **Som** via Web Audio API.
- Banner e destaque visual nas linhas vencedoras.
- Estatísticas da sessão e histórico dos últimos 5 giros salvos no `localStorage`.
- Exportação rápida: **Copiar resumo** e **Baixar .txt**.
- Atalho de teclado: **Barra de Espaço** para girar.

## Como rodar localmente
Abra `index.html` diretamente no navegador (ou use o Live Server no VS Code).

## Publicação (GitHub Pages)
1. Confirme `index.html` na raiz do repositório.
2. Em **Settings → Pages**, selecione **Branch: main** e **`/ (root)`**.
3. Acesse: `https://maristelacosta-jpg.github.io/mini-tigrinho/`
'@ | Set-Content -Path .\README.md -Encoding utf8
