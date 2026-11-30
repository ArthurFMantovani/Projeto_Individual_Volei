const PAGINAS_QUIZ = {
  principal: "./quiz.html",
  situacoes: "./quiz-situacoes.html",
  posicoes: "./quiz-posicoes.html"
};

const NOMES_POSICOES = {
  levantador: "Levantador",
  ponteiro: "Ponteiro",
  central: "Central",
  oposto: "Oposto",
  libero: "Líbero",
  torcedor: "Torcedor"
};
const TOTAL_PERGUNTAS = 10;
const LIMITE_GRAFICO = 10;
const COR_MARINHO = "#12306b";
const COR_LINHA = "#cfc8ba";

const campoPosicao = document.getElementById("dash-posicao");
const linkRefazer = document.getElementById("dash-refazer");
const logo = document.getElementById("dash-logo");
const menu = document.getElementById("dash-menu");
const botaoSair = document.getElementById("dash-sair");
const campoUsuario = document.getElementById("dash-usuario");
const campoNome = document.getElementById("dash-nome");
const abas = document.querySelectorAll(".dash-aba");
const campoStatus = document.getElementById("dash-status");
const blocoVazio = document.getElementById("dash-vazio");
const linkVazio = document.getElementById("dash-vazio-link");
const blocoDados = document.getElementById("dash-dados");
const kpiTotal = document.getElementById("kpi-total");
const kpiUltima = document.getElementById("kpi-ultima");
const kpiUltimaNota = document.getElementById("kpi-ultima-nota");
const kpiAnterior = document.getElementById("kpi-anterior");
const kpiAnteriorNota = document.getElementById("kpi-anterior-nota");
const kpiVariacaoCard = document.getElementById("kpi-variacao-card");
const kpiVariacao = document.getElementById("kpi-variacao");
const kpiVariacaoNota = document.getElementById("kpi-variacao-nota");
const mensagem = document.getElementById("dash-mensagem");

let tentativas = [];
let graficoLinha = null;
let graficoPizza = null;

function lerUsuario() {
  try {
    const usuario = JSON.parse(localStorage.getItem("usuarioLogado") || "null");
    return usuario && usuario.id ? usuario : null;
  } catch {
    return null;
  }
}

function alternarMenu(abrir) {
  const aberto = abrir === undefined ? !menu.classList.contains("aberto") : abrir;

  menu.classList.toggle("aberto", aberto);
  menu.setAttribute("aria-hidden", String(!aberto));
  logo.setAttribute("aria-expanded", String(aberto));
}

function sair() {
  localStorage.removeItem("usuarioLogado");
  sessionStorage.removeItem("tentativaPendente");
  window.location.href = "./index.html";
}

logo.addEventListener("click", () => alternarMenu());
botaoSair.addEventListener("click", sair);

document.addEventListener("click", (evento) => {
  if (!menu.contains(evento.target) && !logo.contains(evento.target)) {
    alternarMenu(false);
  }
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    alternarMenu(false);
  }
});

async function enviarTentativaPendente(usuario) {
  let pendente = null;

  try {
    pendente = JSON.parse(sessionStorage.getItem("tentativaPendente") || "null");
  } catch {
    pendente = null;
  }

  if (!pendente) {
    sessionStorage.removeItem("tentativaPendente");
    return null;
  }

  const resposta = await fetch("/tentativas/registrar", {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      idUsuarioServer: usuario.id,
      tipoQuizServer: pendente.tipoQuiz,
      acertosServer: pendente.acertos
    })
  });

  if (!resposta.ok) {
    if (resposta.status < 500) {
      sessionStorage.removeItem("tentativaPendente");
    }

    throw new Error("Não foi possível salvar sua última tentativa.");
  }

  sessionStorage.removeItem("tentativaPendente");

  return pendente.tipoQuiz;
}

async function buscarTentativas(usuario) {
  const resposta = await fetch(`/tentativas/listar/${usuario.id}`, {
    cache: "no-store"
  });

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar suas tentativas.");
  }

  return resposta.json();
}

function formatarVariacao(percentual) {
  const sinal = percentual > 0 ? "+" : percentual < 0 ? "-" : "";

  return `${sinal}${Math.abs(Math.round(percentual))}%`;
}

function calcularMensagem(atual, anterior) {
  if (atual === TOTAL_PERGUNTAS) {
    return {
      texto: "Perfeito! Você acertou todas as perguntas. Parabéns!",
      clima: "positiva"
    };
  }

  if (anterior === null) {
    return {
      texto: "Primeira tentativa registrada. Faça o quiz de novo para comparar seu desempenho.",
      clima: ""
    };
  }

  if (anterior === 0 && atual > 0) {
    return {
      texto: "Parabéns! Você saiu de zero acertos e já começou a pontuar.",
      clima: "positiva"
    };
  }

  const percentual = ((atual - anterior) / anterior) * 100;

  if (percentual >= 100) {
    return {
      texto: "Parabéns! Você dobrou ou mais o seu desempenho em relação à tentativa anterior.",
      clima: "positiva"
    };
  }

  if (percentual > 0) {
    return {
      texto: "Parabéns! Você evoluiu em relação à tentativa anterior.",
      clima: "positiva"
    };
  }

  if (percentual < 0) {
    return {
      texto: "Que pena! Você acertou menos que na tentativa anterior. Na próxima você recupera.",
      clima: "negativa"
    };
  }

  return {
    texto: "Mesmo desempenho da tentativa anterior. Bora tentar superar?",
    clima: ""
  };
}

function atualizarKpis(lista) {
  const ultima = lista[lista.length - 1].acertos;
  const anterior = lista.length > 1 ? lista[lista.length - 2].acertos : null;

  kpiTotal.textContent = lista.length;

  kpiUltima.textContent = `${ultima}/${TOTAL_PERGUNTAS}`;
  kpiUltimaNota.textContent = `${(ultima * 100) / TOTAL_PERGUNTAS}% de acertos`;

  kpiVariacaoCard.classList.remove("positivo", "negativo");

  if (anterior === null) {
    kpiAnterior.textContent = "—";
    kpiAnteriorNota.textContent = "ainda não existe";
    kpiVariacao.textContent = "—";
    kpiVariacaoNota.textContent = "faça outra tentativa para comparar";
    return;
  }

  kpiAnterior.textContent = `${anterior}/${TOTAL_PERGUNTAS}`;
  kpiAnteriorNota.textContent = `${(anterior * 100) / TOTAL_PERGUNTAS}% de acertos`;

  if (anterior === 0) {
    kpiVariacao.textContent = "—";
    kpiVariacaoNota.textContent = ultima > 0 ? "a anterior teve 0 acertos" : "0 acertos nas duas";

    if (ultima > 0) {
      kpiVariacaoCard.classList.add("positivo");
    }

    return;
  }

  const percentual = ((ultima - anterior) / anterior) * 100;

  kpiVariacao.textContent = formatarVariacao(percentual);
  kpiVariacaoNota.textContent = "em relação à tentativa anterior";

  if (percentual > 0) {
    kpiVariacaoCard.classList.add("positivo");
  } else if (percentual < 0) {
    kpiVariacaoCard.classList.add("negativo");
  }
}

function desenharLinha(lista) {
  const recorte = lista.slice(-LIMITE_GRAFICO);
  const primeiroNumero = lista.length - recorte.length + 1;

  const rotulos = Array.from({ length: LIMITE_GRAFICO }, (_, indice) => String(primeiroNumero + indice));
  const valores = Array.from({ length: LIMITE_GRAFICO }, (_, indice) =>
    indice < recorte.length ? recorte[indice].acertos : null
  );

  if (graficoLinha) {
    graficoLinha.destroy();
  }

  graficoLinha = new Chart(document.getElementById("grafico-linha"), {
    type: "line",

    data: {
      labels: rotulos,
      datasets: [
        {
          label: "Acertos",
          data: valores,
          borderColor: COR_MARINHO,
          backgroundColor: "rgba(18, 48, 107, 0.12)",
          pointBackgroundColor: COR_MARINHO,
          borderWidth: 3,
          pointRadius: 5,
          tension: 0.25,
          fill: true
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: { top: 8, right: 12 }
      },


      plugins: {
        legend: { display: false },

        tooltip: {
          callbacks: {
            title: (itens) => `Tentativa ${itens[0].label}`,
            label: (item) => `${item.parsed.y} de ${TOTAL_PERGUNTAS} acertos`
          }
        }
      },

      scales: {
        x: {
          offset: true,
          title: { display: true, text: "Número da tentativa" },
          grid: { display: false }
        },

        y: {
          min: -0.5,
          max: TOTAL_PERGUNTAS + 0.5,
          afterBuildTicks: (eixo) => {
            eixo.ticks = Array.from({ length: TOTAL_PERGUNTAS + 1 }, (_, valor) => ({ value: valor }));
          },
          title: { display: true, text: "Acertos" }
        }
      }
    }
  });
}

function desenharPizza(acertos) {
  const porcentagemAcertos = (acertos * 100) / TOTAL_PERGUNTAS;
  const porcentagemErros = 100 - porcentagemAcertos;

  if (graficoPizza) {
    graficoPizza.destroy();
  }

  graficoPizza = new Chart(document.getElementById("grafico-pizza"), {
    type: "pie",

    data: {
      labels: [`Acertos (${porcentagemAcertos}%)`, `Erros (${porcentagemErros}%)`],
      datasets: [
        {
          data: [porcentagemAcertos, porcentagemErros],
          backgroundColor: [COR_MARINHO, COR_LINHA],
          borderColor: "#ffffff",
          borderWidth: acertos === 0 || acertos === TOTAL_PERGUNTAS ? 0 : 2
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: { position: "bottom" },

        tooltip: {
          callbacks: {
            label: (item) => `${item.label.split(" ")[0]}: ${item.parsed}%`
          }
        }
      }
    }
  });
}

function mostrarAba(tipo) {
  abas.forEach((aba) => {
    const ativa = aba.dataset.quiz === tipo;

    aba.classList.toggle("ativa", ativa);
    aba.setAttribute("aria-selected", String(ativa));
  });

  const lista = tentativas.filter((tentativa) => tentativa.tipoQuiz === tipo);

  if (lista.length === 0) {
    blocoDados.hidden = true;
    blocoVazio.hidden = false;
    linkRefazer.href = PAGINAS_QUIZ[tipo];
    linkVazio.href = PAGINAS_QUIZ[tipo];
    return;
  }

  blocoVazio.hidden = true;
  blocoDados.hidden = false;

  const ultima = lista[lista.length - 1].acertos;
  const anterior = lista.length > 1 ? lista[lista.length - 2].acertos : null;
  const aviso = calcularMensagem(ultima, anterior);

  atualizarKpis(lista);

  mensagem.textContent = aviso.texto;
  mensagem.className = `dash-mensagem ${aviso.clima}`.trim();

  if (typeof Chart === "undefined") {
    campoStatus.hidden = false;
    campoStatus.textContent = "Não foi possível carregar os gráficos. Confira sua conexão.";
    return;
  }

  desenharLinha(lista);
  desenharPizza(ultima);
}

abas.forEach((aba) => {
  aba.addEventListener("click", () => mostrarAba(aba.dataset.quiz));
});

async function iniciar(usuario) {
  campoUsuario.textContent = usuario.nome;
  campoPosicao.textContent = NOMES_POSICOES[usuario.posicao] || "";
  campoNome.textContent = String(usuario.nome).trim().split(" ")[0];

  let tipoNovo = null;
  let aviso = "";

  try {
    tipoNovo = await enviarTentativaPendente(usuario);
  } catch (erro) {
    console.error("Erro ao salvar tentativa:", erro);
    aviso = `${erro.message} Atualize a página para tentar de novo.`;
  }

  try {
    tentativas = await buscarTentativas(usuario);
  } catch (erro) {
    console.error("Erro ao buscar tentativas:", erro);
    campoStatus.textContent = erro.message;
    return;
  }

  campoStatus.textContent = aviso;
  campoStatus.hidden = aviso === "";

  const ultimoTipo = tentativas.length ? tentativas[tentativas.length - 1].tipoQuiz : null;

  mostrarAba(tipoNovo || ultimoTipo || "principal");
}

const usuarioAtual = lerUsuario();

if (usuarioAtual) {
  iniciar(usuarioAtual);
} else {
  window.location.replace("./cadastro.html");
}