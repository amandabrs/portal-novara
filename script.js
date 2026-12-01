/* A leitura e a gravação são opcionais quando o navegador bloqueia o armazenamento. */
// Recebe a área de armazenamento e a chave; devolve null se a leitura falhar.
function readStorage(area, key) {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

// Tenta salvar uma preferência ou sessão sem interromper o site em caso de erro.
function writeStorage(area, key, value) {
  try {
    window[area].setItem(key, value);
  } catch {
    // Durante a visita, os controles continuam funcionando com os valores da página.
  }
}

/* Acessibilidade: escala na raiz do HTML e tema compartilhado entre as telas. */
// document.documentElement é a tag html, onde aplicamos tema e escala da fonte.
const root = document.documentElement;
const fontButtons = document.querySelectorAll("[data-font]");
const themeButtons = document.querySelectorAll("[data-theme]");
// Os tamanhos permitidos formam um array; o botão muda a posição selecionada.
const fontSizes = [87.5, 100, 112.5, 125, 137.5, 150];
// matchMedia consulta a preferência de tema do dispositivo.
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const savedScale = fontSizes.indexOf(Number(readStorage("localStorage", "velora-font")));
let fontIndex = savedScale < 0 ? 1 : savedScale;
let chosenTheme = readStorage("localStorage", "velora-theme");

// A função muda o tema, a escala e o estado desativado dos botões de fonte.
function applyPreferences() {
  const dark = chosenTheme ? chosenTheme === "dark" : systemTheme.matches;
  const scale = fontSizes[fontIndex];

  root.dataset.theme = dark ? "dark" : "light";
  root.style.fontSize = `${scale}%`;
  document.querySelector("#font-scale").textContent = `${scale}%`;

  // Cada controle data-font recebe um ouvinte de clique.
for (const button of fontButtons) {
    const nextIndex = fontIndex + Number(button.dataset.font);
    button.disabled = nextIndex < 0 || nextIndex >= fontSizes.length;
  }

  // Cada controle data-theme recebe um ouvinte para alternar a aparência.
for (const button of themeButtons) {
    button.setAttribute("aria-pressed", String(dark));
    button.querySelector(".theme-symbol").textContent = dark ? "☀" : "☾";
  }
}

for (const button of fontButtons) {
  button.addEventListener("click", () => {
    fontIndex += Number(button.dataset.font);
    writeStorage("localStorage", "velora-font", String(fontSizes[fontIndex]));
    applyPreferences();
  });
}

for (const button of themeButtons) {
  button.addEventListener("click", () => {
    chosenTheme = root.dataset.theme === "dark" ? "light" : "dark";
    writeStorage("localStorage", "velora-theme", chosenTheme);
    applyPreferences();
  });
}

systemTheme.addEventListener("change", applyPreferences);
applyPreferences();

/* Carrossel: cada mudança atualiza o slide, o indicador e a contagem visível. */
// Os seletores DOM conectam as partes visuais do carrossel ao JavaScript.
const home = document.querySelector("#home");
const carousel = document.querySelector("#carousel");
const slides = carousel.querySelectorAll(".slide");
const slideButtons = carousel.querySelectorAll("[data-slide]");
const rotationButton = document.querySelector("#toggle-rotation");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// O primeiro slide tem índice 0; os seguintes têm índices 1 e 2.
let currentSlide = 0;
let rotationEnabled = !reducedMotion.matches;
let rotationTimer;

// Exibe um slide por vez e atualiza indicadores, contagem e anúncio acessível.
function showSlide(index, announce = false) {
// O operador % faz o índice circular e voltar ao primeiro slide.
  currentSlide = (index + slides.length) % slides.length;
  for (const [position, slide] of slides.entries()) {
    slide.hidden = position !== currentSlide;
    if (position === currentSlide) {
      slideButtons[position].setAttribute("aria-current", "true");
    } else {
      slideButtons[position].removeAttribute("aria-current");
    }
  }
  document.querySelector("#slide-number").textContent = `0${currentSlide + 1} / 0${slides.length}`;

  if (announce) {
    const title = slides[currentSlide].querySelector("h2").textContent;
    document.querySelector("#slide-announcement").textContent = `Slide ${currentSlide + 1} de ${slides.length}. ${title}`;
  }
}

// Agenda a próxima troca apenas quando não há pausa ou interação ativa.
function scheduleRotation() {
// Cancela o temporizador anterior para não acumular trocas.
  clearTimeout(rotationTimer);
  if (rotationEnabled && !home.hidden && !document.hidden &&
      !carousel.matches(":hover") && !carousel.contains(document.activeElement)) {
    rotationTimer = setTimeout(() => {
      showSlide(currentSlide + 1);
      scheduleRotation();
    }, 5000);
  }
}

// Atualiza o estado da reprodução e o ícone/descrição do botão.
function setRotation(enabled) {
  rotationEnabled = enabled;
  rotationButton.setAttribute("aria-label", enabled ? "Pausar carrossel" : "Reproduzir carrossel");
  rotationButton.firstElementChild.textContent = enabled ? "Ⅱ" : "▶";
  scheduleRotation();
}

// Ao escolher um slide manualmente, a rotação para até ser retomada.
function selectSlide(index) {
  setRotation(false);
  showSlide(index, true);
}

document.querySelector("#previous").addEventListener("click", () => selectSlide(currentSlide - 1));
document.querySelector("#next").addEventListener("click", () => selectSlide(currentSlide + 1));
rotationButton.addEventListener("click", () => setRotation(!rotationEnabled));

for (const button of slideButtons) {
  button.addEventListener("click", () => selectSlide(Number(button.dataset.slide)));
}

carousel.addEventListener("pointerenter", scheduleRotation);
carousel.addEventListener("pointerleave", scheduleRotation);
carousel.addEventListener("focusin", scheduleRotation);
carousel.addEventListener("focusout", () => setTimeout(scheduleRotation, 0));
carousel.addEventListener("click", (event) => {
  if (event.target.closest("a")) setRotation(false);
});

// Setas do teclado também podem navegar entre slides.
carousel.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    selectSlide(currentSlide + (event.key === "ArrowRight" ? 1 : -1));
  }
});

document.addEventListener("visibilitychange", scheduleRotation);
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) setRotation(false);
});
setRotation(rotationEnabled);

/* O formulário de contato valida e mantém os dados apenas nos campos da página. */
const contactForm = document.querySelector("#contact-form");
const contactFeedback = document.querySelector("#contact-feedback");
const contactName = contactForm.elements.nome;
const contactMessage = contactForm.elements.mensagem;

// Confere se o nome não está vazio e se a mensagem tem ao menos dez caracteres.
function validateContact() {
  contactName.setCustomValidity(contactName.value.trim() ? "" : "Informe seu nome.");
  contactMessage.setCustomValidity(contactMessage.value.trim().length >= 10 ? "" : "Escreva pelo menos 10 caracteres na mensagem.");
}

contactForm.addEventListener("input", () => {
  validateContact();
  contactFeedback.textContent = "";
});

// preventDefault cancela o envio padrão; apenas validamos os campos.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  validateContact();
  if (contactForm.reportValidity()) {
    contactFeedback.textContent = "Campos validados. A mensagem não foi enviada.";
  }
});
contactForm.querySelector('button[type="submit"]').disabled = false;

/* Dados fixos. O painel e os filtros consultam o mesmo array. */
// Os chamados são exemplos definidos no código, não dados de um servidor.
const tickets = [
  { id: "VEL-108", title: "Acesso à VPN indisponível", category: "Conectividade", status: "Aberto", priority: "Alta" },
  { id: "VEL-107", title: "Permissão para pasta compartilhada", category: "Acessos", status: "Em andamento", priority: "Média" },
  { id: "VEL-106", title: "Impressora do escritório sem conexão", category: "Equipamentos", status: "Aberto", priority: "Média" },
  { id: "VEL-105", title: "Atualização do aplicativo de reuniões", category: "Aplicativos", status: "Resolvido", priority: "Baixa" },
  { id: "VEL-104", title: "Configuração de monitor externo", category: "Equipamentos", status: "Resolvido", priority: "Baixa" },
  { id: "VEL-103", title: "Falha ao entrar no portal interno", category: "Acessos", status: "Em andamento", priority: "Alta" },
  { id: "VEL-102", title: "Rede Wi-Fi instável na sala de reuniões", category: "Conectividade", status: "Resolvido", priority: "Média" },
  { id: "VEL-101", title: "Instalação do leitor de PDF", category: "Aplicativos", status: "Resolvido", priority: "Baixa" }
];

const metrics = document.querySelector("#metrics");
// filter seleciona os chamados e length contabiliza cada status.
const metricValues = [
  ["Total de chamados", tickets.length],
  ["Abertos", tickets.filter((ticket) => ticket.status === "Aberto").length],
  ["Em andamento", tickets.filter((ticket) => ticket.status === "Em andamento").length],
  ["Resolvidos", tickets.filter((ticket) => ticket.status === "Resolvido").length]
];

// createElement constrói os elementos dos indicadores no DOM.
for (const [label, count] of metricValues) {
  const item = document.createElement("div");
  const term = document.createElement("dt");
  const value = document.createElement("dd");
  item.className = "metric";
  term.textContent = label;
  value.textContent = count;
  item.append(term, value);
  metrics.append(item);
}

const ticketSearch = document.querySelector("#ticket-search");
const ticketStatus = document.querySelector("#ticket-status");
const ticketPriority = document.querySelector("#ticket-priority");
const ticketList = document.querySelector("#ticket-list");
const ticketTemplate = document.querySelector("#ticket-template");

// A pesquisa passa para minúsculas e remove os sinais de acentuação.
function normalizeText(text) {
  return text.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{M}/gu, "").trim();
}

// Combina busca textual, status e prioridade para exibir os resultados.
function renderTickets() {
  const query = normalizeText(ticketSearch.value);
  const results = tickets.filter((ticket) => {
    const searchable = normalizeText(`${ticket.id} ${ticket.title} ${ticket.category}`);
    const matchesStatus = !ticketStatus.value || ticket.status === ticketStatus.value;
    const matchesPriority = !ticketPriority.value || ticket.priority === ticketPriority.value;
    return searchable.includes(query) && matchesStatus && matchesPriority;
  });

// Limpa a lista antiga antes de apresentar os resultados filtrados.
  ticketList.replaceChildren();
  for (const ticket of results) {
// cloneNode(true) copia o molde inteiro de um chamado.
    const row = ticketTemplate.content.cloneNode(true);
    row.querySelector(".ticket-id").textContent = ticket.id;
    row.querySelector("h2").textContent = ticket.title;
    row.querySelector("p").textContent = ticket.category;
    row.querySelector(".status-tag").textContent = ticket.status;
    row.querySelector(".priority-tag").textContent = `Prioridade ${ticket.priority.toLocaleLowerCase("pt-BR")}`;
    ticketList.append(row);
  }

  document.querySelector("#ticket-count").textContent = results.length === 1
    ? "1 chamado encontrado"
    : `${results.length} chamados encontrados`;
  document.querySelector("#no-tickets").hidden = results.length > 0;
}

ticketSearch.addEventListener("input", renderTickets);
ticketStatus.addEventListener("change", renderTickets);
ticketPriority.addEventListener("change", renderTickets);
renderTickets();

/* Navegação pelos fragmentos da URL. A sessão da aba serve ao fluxo de apresentação. */
// Os nomes correspondem aos fragmentos da URL: #inicio, #contato, etc.
const publicSections = ["inicio", "recursos", "como-funciona", "contato"];
const internalPages = ["painel", "chamados", "perfil", "preferencias"];
const pages = document.querySelectorAll("main > section[id]");
const publicNav = document.querySelector("#public-nav");
const internalNav = document.querySelector("#internal-nav");
const footer = document.querySelector("#public-footer");
const brand = document.querySelector("#brand-link");
const loginForm = document.querySelector("#login-form");
const loginFeedback = document.querySelector("#login-feedback");
// A sessão é apenas visual e local: não constitui autenticação de produção.
let signedIn = readStorage("sessionStorage", "velora-session") === "active";

// Controla qual seção, menu e rodapé aparece em cada rota.
function renderPage(moveFocus = false) {
// slice(1) remove o # da URL e devolve o identificador da seção.
  let route = location.hash.slice(1);
  if (!route) route = signedIn ? "painel" : "inicio";
  if (!signedIn && internalPages.includes(route)) route = "entrar";
  if (signedIn && !internalPages.includes(route)) route = "painel";
  if (route !== "entrar" && !publicSections.includes(route) && !internalPages.includes(route)) route = "inicio";

  if (location.hash && location.hash !== `#${route}`) {
    history.replaceState(null, "", `#${route}`);
  }

  home.hidden = !publicSections.includes(route);
// Se o visitante entrou, o menu público some e o interno aparece.
  publicNav.hidden = signedIn;
  internalNav.hidden = !signedIn;
  footer.hidden = signedIn;
  brand.href = signedIn ? "#painel" : "#inicio";
  brand.setAttribute("aria-label", signedIn ? "Velora, painel" : "Velora, início");

  for (const page of pages) page.hidden = page.id !== route;

  for (const link of document.querySelectorAll(".site-nav a")) {
    if (link.hash === `#${route}`) {
      link.setAttribute("aria-current", signedIn || route === "entrar" ? "page" : "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  const heading = route === "inicio"
    ? document.querySelector("#conteudo")
    : document.getElementById(route).querySelector("[tabindex='-1']");
  if (moveFocus) {
    heading.focus({ preventScroll: true });
    if (!home.hidden && route !== "inicio") {
      heading.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
    }
  }

  scheduleRotation();
}

// hashchange detecta mudanças de seção sem recarregar o documento.
window.addEventListener("hashchange", () => renderPage(true));
document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#conteudo").focus();
});

loginForm.addEventListener("input", () => {
  loginFeedback.textContent = "";
});

// Este login compara credenciais fixas e só ilustra o fluxo de entrada.
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (loginForm.elements.usuario.value.trim().toLowerCase() !== "visitante" ||
      loginForm.elements.senha.value !== "Velora123") {
    loginFeedback.textContent = "Confira o usuário e a senha da conta de apresentação.";
    loginFeedback.classList.add("error");
    return;
  }

  signedIn = true;
  writeStorage("sessionStorage", "velora-session", "active");
  loginForm.reset();
  loginFeedback.textContent = "";
  location.hash = "painel";
});
loginForm.querySelector('button[type="submit"]').disabled = false;

// O logout limpa sessão e filtros e retorna à página inicial.
document.querySelector("#logout").addEventListener("click", () => {
  signedIn = false;
  writeStorage("sessionStorage", "velora-session", "");
  ticketSearch.value = "";
  ticketStatus.value = "";
  ticketPriority.value = "";
  renderTickets();
  location.hash = "inicio";
});

renderPage(Boolean(location.hash));
