const main = document.getElementById('main');

const secoes = [
    {
        id: 'hero',
        pasta: 'hero'
    },
    {
        id: 'sobre',
        pasta: 'sobre'
    },
    {
        id: 'projetos',
        pasta: 'projetos'
    },
    {
        id: 'certificados',
        pasta: 'certificados'
    },
    {
        id: 'contatos',
        pasta: 'contatos'
    }
];

async function carregarSecao(secao) {

    // Cria a section antes do try
    const elemento = document.createElement('section');
    elemento.id = secao.id;

    main.appendChild(elemento);

    try {

        // =========================
        // CARREGAR HTML
        // =========================

        const resposta = await fetch(
            `${secao.pasta}/index.html`
        );

        if (!resposta.ok) {
            throw new Error(
                `Erro ao carregar ${secao.pasta}/index.html`
            );
        }

        const html = await resposta.text();

        elemento.innerHTML = html;


        // =========================
        // CARREGAR CSS
        // =========================

        const css = document.createElement('link');

        css.rel = 'stylesheet';
        css.href = `${secao.pasta}/style.css`;

        document.head.appendChild(css);

    } catch (erro) {

        console.error(erro);

        elemento.innerHTML = `
            <p>
                Não foi possível carregar a seção ${secao.id}.
            </p>
        `;
    }
}

// =========================
// Função selecionar a secão
// =========================

function ativarSecaoAtual() {

    const links = document.querySelectorAll('.navbar__tab');
    const secoes = document.querySelectorAll('main section');

    const observador = new IntersectionObserver((entradas) => {

            entradas.forEach((entrada) => {

                if (entrada.isIntersecting) {

                // Remove o ativo de todos

                    links.forEach((link) => {
                        link.classList.remove('is-active');
                    });

                    // Encontra o link da seção atual

                    const linkAtivo = document.querySelector(
                        `.navbar__tab[href="#${entrada.target.id}"]`
                    );

                    if (linkAtivo) {
                        linkAtivo.classList.add('is-active');
                    }
                }

            });

        },
        {
            threshold: 0.5
        }
    );

    secoes.forEach((secao) => {
        observador.observe(secao);
    });
}

// =========================
// INICIAR PORTFÓLIO
// =========================

async function iniciar() {

    iniciarMenu();

    for (const secao of secoes) {
        await carregarSecao(secao);
    }

    ativarSecaoAtual();
    iniciarFormularioContato();
    iniciarProjetos();
}

// =========================
// Função Contatos
// =========================

function iniciarFormularioContato() {
    var form = document.getElementById('form-contato');
    if (!form) return;
    var retorno = form.querySelector('.contatos__retorno');
    var botao = form.querySelector('button[type="submit"]');

    function mostrar(msg, tipo) {
        retorno.textContent = msg;
        retorno.className = 'contatos__retorno ' + (tipo === 'ok' ? 'is-ok' : 'is-erro');
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        if (!form.checkValidity()) {
            mostrar('Preencha nome, e-mail válido, assunto e mensagem para enviar.', 'erro');
            var invalido = form.querySelector(':invalid');
            if (invalido) invalido.focus();
            return;
        }

        botao.disabled = true;
        botao.textContent = 'Enviando…';

        fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        })
        .then(function (resp) {
            if (resp.ok) {
                form.reset();
                mostrar('Mensagem enviada. Obrigada pelo contato, retorno em breve!', 'ok');
            } else {
                mostrar('Não foi possível enviar agora. Tente de novo ou escreva para eduarda.santanacont@gmail.com.', 'erro');
            }
        })
        .catch(function () {
            mostrar('Sem conexão no momento. Verifique sua internet e tente de novo.', 'erro');
        })
        .finally(function () {
            botao.disabled = false;
            botao.textContent = 'Enviar mensagem';
        });
    });
}

// =========================
// Menu do celular e botão Contrate-me
// =========================

function iniciarMenu() {
    var toggle = document.getElementById('navToggle');
    var tabs = document.getElementById('navTabs');
    var botaoContrate = document.getElementById('navButton');

    if (toggle && tabs) {
        // Abre e fecha o menu ao tocar no hambúrguer
        toggle.addEventListener('click', function () {
            var aberto = tabs.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', aberto);
            toggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
        });

        // Fecha o menu quando a pessoa escolhe uma seção
        tabs.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                tabs.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-label', 'Abrir menu');
            });
        });
    }

    // Leva até a seção de contatos
    if (botaoContrate) {
        botaoContrate.addEventListener('click', function () {
            var contatos = document.getElementById('contatos');
            if (contatos) contatos.scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// =========================
// Projetos: filtros e paginação
// =========================

function iniciarProjetos() {
    var secao = document.querySelector('.projetos');
    if (!secao) return;

    var botoesFiltro = secao.querySelectorAll('.projetos__filtro');
    var cards = Array.prototype.slice.call(secao.querySelectorAll('.projeto'));
    var paginacao = secao.querySelector('.projetos__paginacao');
    var vazio = secao.querySelector('.projetos__vazio');

    var POR_PAGINA = 6; // quantos cards por página
    var filtroAtual = 'todos';
    var paginaAtual = 1;

    function mostrar() {
        // Cards que pertencem ao filtro escolhido
        var visiveis = cards.filter(function (card) {
            var categorias = (card.dataset.categorias || '').split(' ');
            return filtroAtual === 'todos' || categorias.indexOf(filtroAtual) !== -1;
        });

        var totalPaginas = Math.max(1, Math.ceil(visiveis.length / POR_PAGINA));
        if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;

        var inicio = (paginaAtual - 1) * POR_PAGINA;
        var daPagina = visiveis.slice(inicio, inicio + POR_PAGINA);

        cards.forEach(function (card) {
            card.hidden = daPagina.indexOf(card) === -1;
        });

        if (vazio) vazio.hidden = visiveis.length > 0;

        // Monta os botões da paginação
        paginacao.innerHTML = '';
        paginacao.hidden = totalPaginas <= 1;

        for (var i = 1; i <= totalPaginas; i++) {
            var botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'projetos__pagina';
            botao.textContent = i;
            botao.dataset.pagina = i;
            botao.setAttribute('aria-label', 'Página ' + i);
            if (i === paginaAtual) botao.setAttribute('aria-current', 'page');
            paginacao.appendChild(botao);
        }

        if (paginaAtual < totalPaginas) {
            var proxima = document.createElement('button');
            proxima.type = 'button';
            proxima.className = 'projetos__pagina';
            proxima.innerHTML = '<i class="bi bi-chevron-right" aria-hidden="true"></i>';
            proxima.dataset.pagina = paginaAtual + 1;
            proxima.setAttribute('aria-label', 'Próxima página');
            paginacao.appendChild(proxima);
        }
    }

    botoesFiltro.forEach(function (botao) {
        botao.addEventListener('click', function () {
            botoesFiltro.forEach(function (b) {
                b.classList.remove('is-active');
                b.setAttribute('aria-pressed', 'false');
            });
            botao.classList.add('is-active');
            botao.setAttribute('aria-pressed', 'true');

            filtroAtual = botao.dataset.filtro;
            paginaAtual = 1;
            mostrar();
        });
    });

    paginacao.addEventListener('click', function (e) {
        var botao = e.target.closest('.projetos__pagina');
        if (!botao) return;
        paginaAtual = Number(botao.dataset.pagina);
        mostrar();
        secao.querySelector('.projetos__lista').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    mostrar();
}

iniciar();

// =========================
// Links que não levam a lugar nenhum vão para a página de erro
// =========================

function iniciarLinksQuebrados() {

    // 1. Endereço com # de uma seção que não existe (ex.: index.html#xyz)
    //    As seções são criadas pelo JavaScript, então só dá para conferir agora
    if (location.hash) {
        var alvoInicial = document.getElementById(decodeURIComponent(location.hash.slice(1)));

        if (alvoInicial) {
            alvoInicial.scrollIntoView(); // leva até a seção pedida no link
        } else {
            location.replace('404.html');
            return;
        }
    }

    // 2. Cliques em links "#" vazios ou para seções que não existem
    document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href^="#"]');
        if (!link) return;

        var alvo = decodeURIComponent(link.getAttribute('href').slice(1));

        if (alvo === '' || !document.getElementById(alvo)) {
            e.preventDefault();
            location.href = '404.html';
        }
    });
};