# Velora

A Velora é uma central de suporte de TI para consultar chamados e indicadores de atendimento. A página pública apresenta os recursos e dá acesso a uma área interna com dados fictícios. Esta versão simplificada faz parte do trabalho de Desenvolvimento de Interfaces.

[Abrir a Velora no GitHub Pages](https://amandabrs.github.io/velora/)

## Como executar

Baixe a branch `velora-simplificada` e abra `index.html` no navegador. Não é preciso instalar pacotes ou gerar arquivos. Se preferir servir a pasta localmente, execute `python -m http.server 8000` com Python 3 e acesse `http://localhost:8000`.

Selecione **Entrar** e use a conta de apresentação.

- Usuário: `visitante`
- Senha: `Velora123`

## Tecnologias e arquivos

- **HTML5 · `index.html`** organiza a navegação, os três slides, os formulários, as telas internas e o rodapé. O elemento `template` define o HTML de cada item da lista de chamados.
- **CSS3 · `style.css`** define as variáveis de cor usadas pelos dois temas. Flexbox, Grid e as consultas de mídia ajustam o layout à largura da tela. A maioria dos espaçamentos e textos usa `rem`, unidade relativa ao tamanho definido no elemento raiz.
- **JavaScript puro · `script.js`** conecta as telas e os eventos ao DOM. O array `tickets` contém os dados fixos. O mesmo array alimenta os indicadores e a busca.
- **`assets/`** reúne as três fotos do carrossel, a fonte Manrope e os ícones Material Symbols Rounded, com as atribuições e licenças disponíveis localmente.

## Como os recursos funcionam

- **Carrossel.** `showSlide()` alterna o atributo `hidden` dos slides. `scheduleRotation()` usa um temporizador de cinco segundos. A rotação pausa enquanto o ponteiro ou o foco está no carrossel e ao ocultar a aba. O uso de setas ou indicadores interrompe a rotação até que a pessoa selecione reproduzir. A preferência por movimento reduzido inicia a rotação pausada.
- **Navegação.** `renderPage()` lê o trecho da URL depois de `#`, exibe a seção correspondente e move o foco após a navegação. O acesso às telas internas depende da sessão local de apresentação.
- **Chamados.** `renderTickets()` usa `filter()` para combinar busca por número, título ou categoria com status e prioridade. A busca ignora maiúsculas e acentos.
- **Acessibilidade.** `applyPreferences()` muda o tamanho de fonte da raiz e o atributo `data-theme`. O CSS propaga essas escolhas pela interface. O navegador guarda as preferências quando permite armazenamento local.
- **Contato.** O formulário usa as restrições do HTML e a função `validateContact()` para conferir o preenchimento. A confirmação informa que a mensagem não foi enviada.

## Limitações

O acesso de apresentação é conferido pelo JavaScript do navegador e vale para a aba. Ele ilustra o fluxo de entrada e saída. A conta e os chamados são fictícios, armazenados como dados fixos no código. O perfil é somente para leitura. O projeto funciona sem servidor de aplicação, banco de dados, serviço de autenticação ou serviço de mensagens. Use dados fictícios ao experimentar o formulário de contato.

## Ferramentas de apoio e créditos

- Git e GitHub para versionamento. ChatGPT/Codex para apoio na implementação, revisão e verificação.
- Node.js para conferir a sintaxe do JavaScript e Google Chrome para verificar a interface e os fluxos.
- Fotografias ilustrativas do Pexels, sob a [licença Pexels](https://www.pexels.com/license/). [Equipe](https://www.pexels.com/photo/3184292/), [atendimento](https://www.pexels.com/photo/3769146/) e [tecnologia](https://www.pexels.com/photo/3861969/).
- Licenças da fonte Manrope e dos ícones Material Symbols Rounded na pasta `assets/`.
