const STORAGE_KEY = "dinoRanking";

function obterRanking() {
  const dados = localStorage.getItem(STORAGE_KEY);

  if (!dados) {
    return [];
  }

  try {
    const ranking = JSON.parse(dados);

    if (Array.isArray(ranking)) {
      return ranking.filter(function (score) {
        return Number.isFinite(score);
      });
    }

    return [];
  } catch (error) {
    return [];
  }
}

function salvarRanking(ranking) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ranking));
}

function salvarPontuacao(score) {
  const pontuacao = Number(score);

  if (!Number.isFinite(pontuacao) || pontuacao <= 0) {
    return;
  }

  const ranking = obterRanking();

  ranking.push(pontuacao);

  if (typeof quickSort === "function") {
    quickSort(ranking, 0, ranking.length - 1);
  }

  ranking.reverse();

  const top10 = ranking.slice(0, 10);

  salvarRanking(top10);
  atualizarRanking();
}

function limparRanking() {
  localStorage.removeItem(STORAGE_KEY);
  atualizarRanking();
}

function criarItemRanking(score, posicao) {
  const item = document.createElement("li");

  item.textContent = posicao + "º lugar - " + score + " pontos";

  return item;
}

function atualizarRanking() {
  const lista = document.getElementById("ranking");

  if (!lista) {
    return;
  }

  lista.innerHTML = "";

  const ranking = obterRanking();

  if (typeof quickSort === "function") {
    quickSort(ranking, 0, ranking.length - 1);
  }

  ranking.reverse();

  const top10 = ranking.slice(0, 10);

  if (top10.length === 0) {
    const item = document.createElement("li");
    item.textContent = "Nenhuma pontuação registrada";
    lista.appendChild(item);
    return;
  }

  top10.forEach(function (score, index) {
    const item = criarItemRanking(score, index + 1);
    lista.appendChild(item);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  atualizarRanking();

  const clearBtn = document.getElementById("clearBtn");

  if (clearBtn) {
    clearBtn.addEventListener("click", limparRanking);
  }
});