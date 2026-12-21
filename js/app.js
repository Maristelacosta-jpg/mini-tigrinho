const SIMBOLOS = [
  { emoji: "🍊", valor: 2 },
  { emoji: "🧨", valor: 3 },
  { emoji: "🧧", valor: 4 },
  { emoji: "💰", valor: 6 },
  { emoji: "🐯", valor: 10 },
];

const LINHAS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const STORAGE_KEY = "mini_tigrinho_historico_v1";

const gridEl = document.getElementById("grid");
const saldoEl = document.getElementById("saldo");
const apostaEl = document.getElementById("aposta");
const msgEl = document.getElementById("mensagem");
const historicoEl = document.getElementById("historico");

const btnMenos = document.getElementById("btnMenos");
const btnMais = document.getElementById("btnMais");
const btnGirar = document.getElementById("btnGirar");
const btnReset = document.getElementById("btnReset");
const btnTurbo = document.getElementById("btnTurbo");
const btnSom = document.getElementById("btnSom");
const btnCopiar = document.getElementById("btnCopiar");
const btnBaixar = document.getElementById("btnBaixar");

let saldo = 1000;
let aposta = 50;
let girando = false;
let turbo = false;
let somAtivo = true;
let historico = carregarHistorico();
let audioCtx = null;

const cells = Array.from({ length: 9 }, (_, i) => {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.textContent = SIMBOLOS[i % SIMBOLOS.length].emoji;
  gridEl?.appendChild(cell);
  return cell;
});

function sortear() {
  const r = Math.random();
  if (r < 0.35) return SIMBOLOS[0];
  if (r < 0.60) return SIMBOLOS[1];
  if (r < 0.80) return SIMBOLOS[2];
  if (r < 0.93) return SIMBOLOS[3];
  return SIMBOLOS[4];
}

function carregarHistorico() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function salvarHistorico(item) {
  historico = [item, ...historico].slice(0, 5);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historico));
  } catch {}
  renderHistorico();
}

function renderHistorico() {
  if (!historicoEl) return;
  if (!historico.length) {
    historicoEl.innerHTML = "<li>Nenhum giro registrado ainda.</li>";
    return;
  }
  historicoEl.innerHTML = historico
    .map(
      (h) =>
        `<li>${h.hora} — Aposta ${h.aposta} | ${h.ganho > 0 ? `+${h.ganho}` : "0"} | Saldo ${h.saldo}</li>`
    )
    .join("");
}

function tocarSom(tipo) {
  if (!somAtivo) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const agora = audioCtx.currentTime;

    if (tipo === "win") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, agora);
      osc.frequency.setValueAtTime(659.25, agora + 0.09);
      osc.frequency.setValueAtTime(783.99, agora + 0.18);
      gain.gain.setValueAtTime(0.12, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.35);
      osc.start(agora);
      osc.stop(agora + 0.35);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, agora);
      gain.gain.setValueAtTime(0.05, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.08);
      osc.start(agora);
      osc.stop(agora + 0.08);
    }
  } catch {}
}

function montarResumo() {
  const linhasHist = historico.length
    ? historico
        .map(
          (h, i) =>
            `${i + 1}. ${h.hora} | Aposta: ${h.aposta} | Ganho: ${h.ganho} | Saldo: ${h.saldo}`
        )
        .join("\n")
    : "Sem giros registrados.";
  return `Mini Tigrinho (Moedas Fictícias)\nSaldo atual: ${saldo}\nAposta atual: ${aposta}\n\nÚltimos 5 giros:\n${linhasHist}`;
}

function atualizarHUD() {
  if (saldoEl) saldoEl.textContent = saldo;
  if (apostaEl) apostaEl.textContent = aposta;
  if (btnMenos) btnMenos.disabled = girando || aposta <= 50;
  if (btnMais) btnMais.disabled = girando || aposta >= 500;
  if (btnGirar) btnGirar.disabled = girando || saldo < aposta;
  if (btnReset) btnReset.disabled = girando;
  if (btnTurbo) {
    btnTurbo.textContent = `Turbo: ${turbo ? "ON" : "OFF"}`;
    btnTurbo.classList.toggle("ativo", turbo);
  }
  if (btnSom) {
    btnSom.textContent = `Som: ${somAtivo ? "ON" : "OFF"}`;
    btnSom.classList.toggle("ativo", somAtivo);
  }
}

if (btnTurbo) {
  btnTurbo.onclick = () => {
    turbo = !turbo;
    atualizarHUD();
  };
}

if (btnSom) {
  btnSom.onclick = () => {
    somAtivo = !somAtivo;
    tocarSom("spin");
    atualizarHUD();
  };
}

if (btnMenos) {
  btnMenos.onclick = () => {
    if (!girando && aposta > 50) {
      aposta -= 50;
      atualizarHUD();
    }
  };
}

if (btnMais) {
  btnMais.onclick = () => {
    if (!girando && aposta < 500) {
      aposta += 50;
      atualizarHUD();
    }
  };
}

if (btnReset) {
  btnReset.onclick = () => {
    if (girando) return;
    saldo = 1000;
    aposta = 50;
    cells.forEach((c) => c.classList.remove("win"));
    if (msgEl) msgEl.textContent = "Saldo recarregado!";
    atualizarHUD();
  };
}

if (btnCopiar) {
  btnCopiar.onclick = async () => {
    try {
      await navigator.clipboard.writeText(montarResumo());
      if (msgEl) msgEl.textContent = "Resumo copiado!";
    } catch {
      if (msgEl) msgEl.textContent = "Não foi possível copiar automaticamente.";
    }
  };
}

if (btnBaixar) {
  btnBaixar.onclick = () => {
    const blob = new Blob([montarResumo()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resumo-mini-tigrinho.txt";
    a.click();
    URL.revokeObjectURL(url);
  };
}

function girar() {
  if (girando || saldo < aposta) {
    if (msgEl && saldo < aposta) msgEl.textContent = "Saldo insuficiente!";
    return;
  }

  girando = true;
  const apostaAtual = aposta;
  saldo -= apostaAtual;
  cells.forEach((c) => c.classList.remove("win"));
  if (msgEl) msgEl.textContent = "Girando...";
  atualizarHUD();

  const maxVoltas = turbo ? 3 : 10;
  const intervalo = turbo ? 35 : 70;
  let voltas = 0;

  const timer = setInterval(() => {
    cells.forEach((c) => {
      c.textContent = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)].emoji;
    });
    tocarSom("spin");

    if (++voltas >= maxVoltas) {
      clearInterval(timer);
      const resultado = cells.map((c) => {
        const s = sortear();
        c.textContent = s.emoji;
        return s;
      });

      let ganho = 0;
      const premiados = new Set();

      for (const [a, b, c] of LINHAS) {
        if (
          resultado[a].emoji === resultado[b].emoji &&
          resultado[b].emoji === resultado[c].emoji
        ) {
          ganho += apostaAtual * resultado[a].valor;
          premiados.add(a);
          premiados.add(b);
          premiados.add(c);
        }
      }

      if (ganho > 0) {
        saldo += ganho;
        premiados.forEach((i) => cells[i].classList.add("win"));
        tocarSom("win");
        if (msgEl) msgEl.textContent = `Ganhou +${ganho} moedas!`;
      } else if (msgEl) {
        msgEl.textContent = "Não foi dessa vez.";
      }

      const hora = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      salvarHistorico({ hora, aposta: apostaAtual, ganho, saldo });

      girando = false;
      atualizarHUD();
    }
  }, intervalo);
}

if (btnGirar) btnGirar.onclick = girar;

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.repeat) {
    e.preventDefault();
    girar();
  }
});

renderHistorico();
atualizarHUD();