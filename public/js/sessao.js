const CHAVE_USUARIO = "usuarioLogado";

function lerUsuarioLogado() {
  try {
    const usuario = JSON.parse(localStorage.getItem(CHAVE_USUARIO) || "null");
    return usuario && usuario.id ? usuario : null;
  } catch {
    return null;
  }
}

function encerrarSessao() {
  localStorage.removeItem(CHAVE_USUARIO);
  sessionStorage.removeItem("tentativaPendente");
  window.location.href = "./index.html";
}

function atualizarBotoesDoTopo() {
  const acoes = document.querySelector(".topo-acoes");

  if (!acoes || !lerUsuarioLogado()) {
    return;
  }

  const painel = document.createElement("a");
  painel.href = "./dashboard.html";
  painel.className = "botao-cadastro";
  painel.textContent = "Minha dashboard";

  const sair = document.createElement("button");
  sair.type = "button";
  sair.className = "botao-entrar";
  sair.textContent = "Sair";
  sair.addEventListener("click", encerrarSessao);

  acoes.replaceChildren(painel, sair);
}

if (document.body.classList.contains("pagina-auth") && lerUsuarioLogado()) {
  window.location.replace("./dashboard.html");
}

atualizarBotoesDoTopo();