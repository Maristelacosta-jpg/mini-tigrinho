const simbolos = [
  { emoji: '🍊', valor: 2 },
  { emoji: '🧨', valor: 3 },
  { emoji: '🧧', valor: 4 },
  { emoji: '💰', valor: 6 },
  { emoji: '🐯', valor: 10 }
];
const linhas = [[0,1,2], [3,4,5], [6,7,8], [0,4,8], [2,4,6]];
let saldo = 1000, aposta = 50, girando = false;

const gridEl = document.getElementById('grid');
const saldoEl = document.getElementById('saldo');
const apostaEl = document.getElementById('aposta');
const msgEl = document.getElementById('mensagem');
const btnGirar = document.getElementById('btnGirar');

for (let i = 0; i < 9; i++) {
  const cell = document.createElement('div');
  cell.className = 'cell';
  cell.textContent = simbolos[i % simbolos.length].emoji;
  gridEl.appendChild(cell);
}

function sortear() {
  const r = Math.random();
  if (r < 0.35) return simbolos[0];
  if (r < 0.60) return simbolos[1];
  if (r < 0.80) return simbolos[2];
  if (r < 0.93) return simbolos[3];
  return simbolos[4];
}

function atualizarHUD() {
  saldoEl.textContent = saldo;
  apostaEl.textContent = aposta;
}

document.getElementById('btnMenos').onclick = () => {
  if (!girando && aposta > 50) { aposta -= 50; atualizarHUD(); }
};
document.getElementById('btnMais').onclick = () => {
  if (!girando && aposta < 500) { aposta += 50; atualizarHUD(); }
};
document.getElementById('btnReset').onclick = () => {
  saldo = 1000; aposta = 50; atualizarHUD(); msgEl.textContent = 'Saldo recarregado!';
};

btnGirar.onclick = () => {
  if (girando || saldo < aposta) {
    msgEl.textContent = saldo < aposta ? 'Saldo insuficiente!' : msgEl.textContent;
    return;
  }
  girando = true; btnGirar.disabled = true; saldo -= aposta; atualizarHUD();
  const cells = [...document.querySelectorAll('.cell')];
  cells.forEach((c) => c.classList.remove('win'));

  let voltas = 0;
  const timer = setInterval(() => {
    cells.forEach((c) => { c.textContent = simbolos[Math.floor(Math.random() * simbolos.length)].emoji; });
    if (++voltas >= 10) {
      clearInterval(timer);
      const resultado = cells.map((c) => { const s = sortear(); c.textContent = s.emoji; return s; });
      let ganho = 0;
      const premiados = new Set();
      for (const [a, b, c] of linhas) {
        if (resultado[a].emoji === resultado[b].emoji && resultado[b].emoji === resultado[c].emoji) {
          ganho += aposta * resultado[a].valor;
          premiados.add(a); premiados.add(b); premiados.add(c);
        }
      }
      if (ganho > 0) {
        saldo += ganho;
        premiados.forEach((i) => cells[i].classList.add('win'));
        msgEl.textContent = `Ganhou +${ganho} moedas!`;
      } else {
        msgEl.textContent = 'Não foi dessa vez.';
      }
      atualizarHUD(); girando = false; btnGirar.disabled = false;
    }
  }, 70);
};
atualizarHUD();
