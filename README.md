# Velora — Central de Suporte de TI

A **Velora** é uma interface de suporte de TI que criei para apresentar uma forma simples de consultar chamados, visualizar indicadores e navegar entre as áreas de atendimento. Desenvolvi a página com **HTML, CSS e JavaScript puro**, como parte da disciplina de Desenvolvimento de Interfaces.

Nesta versão, mantive uma página inicial com carrossel, apresentação de recursos, formulário de contato e uma área interna com painel, chamados e perfil. Os dados são fictícios e servem para mostrar como a interface funciona.

- [Abrir o site da Velora](https://amandabrs.github.io/velora/)

## Como abrir o projeto

1. Acesse a branch `velora-simplificada` no GitHub e baixe os arquivos em **Code → Download ZIP**.
2. Extraia a pasta e abra o arquivo `index.html` no navegador.
3. Se quiser usar um servidor local, abra a pasta no terminal e execute `python -m http.server 8000` com Python 3 instalado. Depois, acesse `http://localhost:8000`.
4. Não é necessário instalar frameworks ou gerar arquivos antes de abrir o site.

## Roteiro para conhecer a Velora

Na página inicial, você encontra o carrossel, os recursos, a seção **Como funciona**, o formulário de contato e o botão **Entrar**.

Para acessar a parte interna, use estes dados **fictícios**:

| Campo | Dados de acesso |
|---|---|
| Usuário | `visitante` |
| Senha | `Velora123` |

1. **Página inicial:** observe os três slides do carrossel. Ele avança automaticamente a cada cinco segundos quando não está pausado e nem sendo usado. Experimente as setas, as bolinhas e o botão de pausa/reprodução.
2. **Acessibilidade:** teste os botões **A−**, **A+** e o modo claro/escuro, que ficam no cabeçalho. O ajuste da fonte vai de 87,5% a 150%.
3. **Contato:** preencha os campos para verificar a validação. O formulário **não envia mensagens**.
4. **Entrada:** clique em **Entrar** e use o usuário e a senha acima.
5. **Painel:** visualize os totais, o gráfico de barras por status e os quatro chamados mais recentes, todos montados a partir dos mesmos dados de exemplo.
6. **Chamados:** pesquise pelo título, número ou categoria e use os filtros de status e prioridade.
7. **Perfil e preferências:** consulte o perfil de exemplo e ajuste a aparência da página.
8. **Saída:** clique em **Sair** para voltar à página inicial.

## Como organizei o código

Separei o projeto em três arquivos principais para ficar mais fácil entender o papel de cada um:

1. **Estrutura — `index.html`.** Coloquei nele os menus, o carrossel com três slides, os cartões de recursos, os formulários, as áreas internas e o rodapé. Usei elementos HTML semânticos, como `header`, `nav`, `main`, `section` e `footer`.
2. **Visual — `style.css`.** Concentrei as cores em variáveis CSS e usei **Flexbox**, **Grid** e **media queries** para adaptar a página a diferentes tamanhos de tela. O tema escuro troca os valores dessas variáveis.
3. **Interações — `script.js`.** Usei JavaScript para identificar cliques, trocar slides, mudar o tema e o tamanho do texto, controlar a navegação e filtrar os chamados. As mudanças visuais são feitas pela manipulação do **DOM**.
4. **Imagens e fontes — `assets/`.** Guardei as fotografias do carrossel, a fonte Manrope e os ícones usados na interface, com seus arquivos de licença.

## Como funcionam as principais partes

### Carrossel

Os três slides estão no HTML. No JavaScript, a função `showSlide()` escolhe qual aparece, atualiza os indicadores e mostra a numeração. A função `scheduleRotation()` usa `setTimeout()` para programar a troca após **cinco segundos**.

A troca automática pausa durante a interação com o carrossel, quando a página não está visível e quando o usuário a desativa. Também respeita a preferência do dispositivo por movimento reduzido.

### Navegação e entrada

A função `renderPage()` usa a parte da URL depois do símbolo `#` para escolher a tela. Assim, consigo mostrar as seções sem precisar criar um arquivo HTML para cada uma.

O menu público aparece antes da entrada. Depois, a interface passa a mostrar **Painel**, **Chamados**, **Perfil** e **Preferências**. O estado dessa sessão de apresentação fica no `sessionStorage`, apenas na aba do navegador.

### Chamados e indicadores

Os oito chamados são objetos de exemplo dentro do array `tickets`, no `script.js`. Usei `filter()` para contar chamados por status e para combinar pesquisa por texto, status e prioridade.

No painel, também usei os mesmos dados para montar um **gráfico de barras feito com CSS** e uma lista com os **quatro primeiros chamados**. Assim, não precisei instalar biblioteca de gráficos nem repetir os registros.

A função `renderTickets()` atualiza os resultados na tela. Para montar cada item, ela copia o elemento `template` que está no HTML. A pesquisa ignora diferenças entre letras maiúsculas, minúsculas e acentos.

### Tema e tamanho da fonte

A função `applyPreferences()` altera o atributo `data-theme` do HTML e o tamanho da fonte da raiz. O CSS usa essas informações para atualizar as cores e acompanhar a escala escolhida.

As preferências são guardadas no `localStorage` quando o navegador permite, para não precisar escolher tudo de novo a cada acesso.

### Formulário de contato

Usei os atributos `required`, `type="email"` e limites de caracteres no HTML. A função `validateContact()` confere o nome e o tamanho da mensagem. O botão apenas valida o preenchimento: **não há envio para e-mail ou servidor**.

## Cores, responsividade e acessibilidade

Escolhi o **roxo** como cor principal para destacar botões, links importantes e o carrossel. Combinei fundos claros com textos escuros para facilitar a leitura. No modo escuro, utilizei fundos em tons profundos de roxo e textos claros.

Voltei a usar um **gradiente roxo** nos destaques da página. Também acrescentei efeitos leves quando passo o mouse sobre botões, cartões, chamados e imagens. Esses movimentos foram feitos apenas com CSS (`:hover`, `transform` e `transition`) e ficam desativados para quem prefere reduzir animações.

Algumas cores definidas no CSS:

| Uso | Tema claro | Tema escuro |
|---|---|---|
| Fundo da página | `#f9f8fc` | `#161222` |
| Superfície dos cartões | `#ffffff` | `#201a2e` |
| Texto principal | `#1d1733` | `#f7f2ff` |
| Cor principal dos botões | `#5830b5` | `#c6aeff` |

Também incluí:
- Botões para aumentar e diminuir o texto;
- Alternância entre tema claro e escuro;
- Indicadores e controles manuais no carrossel;
- Opção de pausar a reprodução automática;
- Foco visível para navegação por teclado;
- Link para pular diretamente ao conteúdo;
- Rótulos nos formulários e textos de apoio para leitores de tela;
- Layout que se adapta ao computador e ao celular.

Essas escolhas seguem princípios de usabilidade e acessibilidade. Uma avaliação completa de conformidade com a WCAG exigiria testes adicionais em diferentes dispositivos e tecnologias assistivas.

## Limitações desta versão

A Velora é uma **aplicação front-end estática**. Não possui backend, banco de dados, autenticação de produção nem serviço de envio de mensagens.

O login usa credenciais fixas para apresentar a navegação. Os chamados e o perfil são fictícios e não podem ser alterados pelo visitante. O acesso visual às áreas internas não representa um controle de segurança real.

Preferi manter essas funções mais simples para conseguir estudar e explicar com clareza a estrutura e as interações do site.

## Versionamento com Git e GitHub

Mantive o **Portal Novara original na branch `main`** e desenvolvi a Velora na **`velora-simplificada`**. Assim, consigo comparar as versões sem perder o código anterior.

Os commits registram as alterações feitas no projeto. Usei mensagens em português para identificar as etapas de desenvolvimento e as revisões dos comentários.

## Ferramentas, créditos e referências

- **Tecnologias:** HTML5, CSS3 e JavaScript, sem framework front-end.
- **Versionamento:** Git e GitHub.
- **Apoio ao desenvolvimento:** ChatGPT, utilizados para ajudar no desenvolvimento e testes.
- **Verificação e execução local:** Node.js para verificação de sintaxe, navegador para conferir a interface e Python 3 como opção de servidor local.
- **Acessibilidade:** [WCAG 2.2 — W3C](https://www.w3.org/TR/WCAG22/) e [MDN — Introdução à acessibilidade](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Accessibility).
- **Armazenamento no navegador:** [MDN — Web Storage API](https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Storage_API).
- **Publicação:** [GitHub Docs — GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
- **Fotografias:** Pexels, conforme a [licença Pexels](https://www.pexels.com/license/): [equipe](https://www.pexels.com/photo/3184292/), [atendimento](https://www.pexels.com/photo/3769146/) e [tecnologia](https://www.pexels.com/photo/3861969/).
- **Fontes e ícones:** Manrope e Material Symbols Rounded, com as licenças na pasta `assets/`.
