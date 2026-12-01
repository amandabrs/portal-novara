/* Aqui tento ler o que foi salvo no navegador. Se não der, sigo sem travar o site. */
// Recebo onde vou procurar e qual informação quero encontrar.
function readStorage(area, key) {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

// Aqui tento guardar uma informação, como o tema ou a sessão.
function writeStorage(area, key, value) {
  try {
    window[area].setItem(key, value);
  } catch {
    // Se não conseguir salvar, os botões ainda funcionam enquanto a página está aberta.
  }
}

/* Esses controles mudam a fonte e as cores da página. */
// Peguei o elemento html porque é nele que mudo o tema e o tamanho da fonte.
const root = document.documentElement;
const fontButtons = document.querySelectorAll("[data-font]");
const themeButtons = document.querySelectorAll("[data-theme]");
// Deixei esses tamanhos prontos pra não aumentar ou diminuir sem limite.
const fontSizes = [87.5, 100, 112.5, 125, 137.5, 150];
// Aqui vejo se o dispositivo já está usando o modo escuro.
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const savedScale = fontSizes.indexOf(Number(readStorage("localStorage", "velora-font")));
let fontIndex = savedScale < 0 ? 1 : savedScale;
let chosenTheme = readStorage("localStorage", "velora-theme");

// Essa função aplica o tema, muda a fonte e trava os botões quando chegam no limite.
function applyPreferences() {
  const dark = chosenTheme ? chosenTheme === "dark" : systemTheme.matches;
  const scale = fontSizes[fontIndex];

  root.dataset.theme = dark ? "dark" : "light";
  root.style.fontSize = `${scale}%`;
  document.querySelector("#font-scale").textContent = `${scale}%`;

  // Faço cada botão A− ou A+ reagir quando a pessoa clica.
for (const button of fontButtons) {
    const nextIndex = fontIndex + Number(button.dataset.font);
    button.disabled = nextIndex < 0 || nextIndex >= fontSizes.length;
  }

  // Faço o botão do tema alternar entre claro e escuro.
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

/* Aqui começa a parte que controla os slides do carrossel. */
// Primeiro pego os elementos do carrossel que já estão no HTML.
const home = document.querySelector("#home");
const carousel = document.querySelector("#carousel");
const slides = carousel.querySelectorAll(".slide");
const slideButtons = carousel.querySelectorAll("[data-slide]");
const rotationButton = document.querySelector("#toggle-rotation");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// Começo pelo slide 0, que é o primeiro, porque o JavaScript conta a partir do zero.
let currentSlide = 0;
let rotationEnabled = !reducedMotion.matches;
let rotationTimer;

// Essa função mostra o slide escolhido e atualiza as bolinhas e a numeração.
function showSlide(index, announce = false) {
// Usei % pra voltar ao primeiro slide quando passar do último.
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

// Aqui programo a troca automática, mas só quando o carrossel não estiver pausado.
function scheduleRotation() {
// Limpo o tempo anterior pra não ficar programando várias trocas juntas.
  clearTimeout(rotationTimer);
  if (rotationEnabled && !home.hidden && !document.hidden &&
      !carousel.matches(":hover") && !carousel.contains(document.activeElement)) {
    rotationTimer = setTimeout(() => {
      showSlide(currentSlide + 1);
      scheduleRotation();
    }, 5000);
  }
}

// Essa função decide se o carrossel está rodando ou pausado.
function setRotation(enabled) {
  rotationEnabled = enabled;
  rotationButton.setAttribute("aria-label", enabled ? "Pausar carrossel" : "Reproduzir carrossel");
  rotationButton.firstElementChild.textContent = enabled ? "Ⅱ" : "▶";
  scheduleRotation();
}

// Quando a pessoa escolhe um slide, eu paro a troca automática.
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

// Também deixei as setas do teclado funcionarem no carrossel.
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

/* Esse formulário só confere os dados digitados, sem enviar nada. */
const contactForm = document.querySelector("#contact-form");
const contactFeedback = document.querySelector("#contact-feedback");
const contactName = contactForm.elements.nome;
const contactMessage = contactForm.elements.mensagem;

// Confiro se tem nome e se a mensagem tem pelo menos dez caracteres.
function validateContact() {
  contactName.setCustomValidity(contactName.value.trim() ? "" : "Informe seu nome.");
  contactMessage.setCustomValidity(contactMessage.value.trim().length >= 10 ? "" : "Escreva pelo menos 10 caracteres na mensagem.");
}

contactForm.addEventListener("input", () => {
  validateContact();
  contactFeedback.textContent = "";
});

// Impedi o envio padrão porque aqui quero apenas validar o formulário.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  validateContact();
  if (contactForm.reportValidity()) {
    contactFeedback.textContent = "Campos validados. A mensagem não foi enviada.";
  }
});
contactForm.querySelector('button[type="submit"]').disabled = false;

/* Aqui deixei alguns chamados fictícios pra preencher o painel. */
// Cada chamado é um objeto dentro de uma lista. Não estou usando banco de dados.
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
// Uso filter pra separar os chamados por situação e length pra contar.
const metricValues = [
  ["Total de chamados", tickets.length],
  ["Abertos", tickets.filter((ticket) => ticket.status === "Aberto").length],
  ["Em andamento", tickets.filter((ticket) => ticket.status === "Em andamento").length],
  ["Resolvidos", tickets.filter((ticket) => ticket.status === "Resolvido").length]
];

// Crio os cartões com JavaScript e coloco cada um na página.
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

// Aqui monto o gráfico usando os mesmos números do painel, sem biblioteca extra.
const statusChart = document.querySelector("#status-chart");
const chartData = metricValues.slice(1);
const largestCount = Math.max(...chartData.map((item) => item[1]), 1);

for (const [status, count] of chartData) {
  const item = document.createElement("div");
  item.className = "status-chart-item";

  const label = document.createElement("div");
  label.className = "status-chart-label";
  const name = document.createElement("span");
  name.textContent = status;
  const number = document.createElement("strong");
  number.textContent = count;
  label.append(name, number);

  const track = document.createElement("div");
  track.className = "status-chart-track";
  const bar = document.createElement("div");
  bar.className = "status-chart-bar";
  // A maior barra ocupa 100%; as outras ficam proporcionais a ela.
  bar.style.width = `${(count / largestCount) * 100}%`;
  track.append(bar);
  item.append(label, track);
  statusChart.append(item);
}

// Mostro os quatro primeiros chamados, aproveitando a ordem do array que já existe.
const recentTickets = document.querySelector("#recent-tickets");
for (const ticket of tickets.slice(0, 4)) {
  const row = document.createElement("li");
  row.className = "recent-ticket";
  const info = document.createElement("div");
  info.className = "recent-ticket-info";
  const code = document.createElement("span");
  code.className = "recent-ticket-id";
  code.textContent = ticket.id;
  const title = document.createElement("span");
  title.className = "recent-ticket-title";
  title.textContent = ticket.title;
  const status = document.createElement("span");
  status.className = "recent-ticket-status";
  status.textContent = ticket.status;
  info.append(code, title);
  row.append(info, status);
  recentTickets.append(row);
}

const ticketSearch = document.querySelector("#ticket-search");
const ticketStatus = document.querySelector("#ticket-status");
const ticketPriority = document.querySelector("#ticket-priority");
const ticketList = document.querySelector("#ticket-list");
const ticketTemplate = document.querySelector("#ticket-template");

// Deixo tudo em minúsculas e tiro os acentos pra facilitar a busca.
function normalizeText(text) {
  return text.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{M}/gu, "").trim();
}

// Aqui junto a busca por texto com os filtros de status e prioridade.
function renderTickets() {
  const query = normalizeText(ticketSearch.value);
  const results = tickets.filter((ticket) => {
    const searchable = normalizeText(`${ticket.id} ${ticket.title} ${ticket.category}`);
    const matchesStatus = !ticketStatus.value || ticket.status === ticketStatus.value;
    const matchesPriority = !ticketPriority.value || ticket.priority === ticketPriority.value;
    return searchable.includes(query) && matchesStatus && matchesPriority;
  });

// Apago os resultados anteriores antes de mostrar a lista atualizada.
  ticketList.replaceChildren();
  for (const ticket of results) {
// Copio o modelo do HTML pra montar cada chamado da lista.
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

/* Aqui organizo as telas públicas e as que aparecem depois de entrar. */
// Esses nomes são as partes da URL, como #inicio e #contato.
const publicSections = ["inicio", "recursos", "como-funciona", "contato"];
const internalPages = ["painel", "chamados", "perfil", "preferencias"];
const pages = document.querySelectorAll("main > section[id]");
const publicNav = document.querySelector("#public-nav");
const internalNav = document.querySelector("#internal-nav");
const footer = document.querySelector("#public-footer");
const brand = document.querySelector("#brand-link");
const loginForm = document.querySelector("#login-form");
const loginFeedback = document.querySelector("#login-feedback");
// Guardo só se a pessoa entrou nesta aba, não é uma autenticação real.
let signedIn = readStorage("sessionStorage", "velora-session") === "active";

// Essa função escolhe qual tela e qual menu devem aparecer.
function renderPage(moveFocus = false) {
// Tiro o # do endereço pra descobrir qual tela mostrar.
  let route = location.hash.slice(1);
  if (!route) route = signedIn ? "painel" : "inicio";
  if (!signedIn && internalPages.includes(route)) route = "entrar";
  if (signedIn && !internalPages.includes(route)) route = "painel";
  if (route !== "entrar" && !publicSections.includes(route) && !internalPages.includes(route)) route = "inicio";

  if (location.hash && location.hash !== `#${route}`) {
    history.replaceState(null, "", `#${route}`);
  }

  home.hidden = !publicSections.includes(route);
// Se a pessoa entrou, escondo o menu público e mostro o interno.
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

// Quando muda o # do endereço, atualizo a tela sem recarregar tudo.
window.addEventListener("hashchange", () => renderPage(true));
document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#conteudo").focus();
});

loginForm.addEventListener("input", () => {
  loginFeedback.textContent = "";
});

// Aqui comparo usuário e senha fixos só pra simular a entrada.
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

// Ao sair, limpo a sessão e os filtros e volto pra página inicial.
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
