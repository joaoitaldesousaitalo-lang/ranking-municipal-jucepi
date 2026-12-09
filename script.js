const tabela = document.getElementById("tabela-municipios");
const pesquisa = document.getElementById("pesquisa");
const filtroClassificacao = document.getElementById("filtro-classificacao");

let municipios = [];

// Converte valores numéricos, inclusive números com vírgula decimal
function numero(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return 0;
    }

    if (typeof valor === "string") {
        valor = valor.trim();

        if (valor.includes(",")) {
            valor = valor.replace(/\./g, "").replace(",", ".");
        }
    }

    const resultado = Number(valor);
    return Number.isFinite(resultado) ? resultado : 0;
}

// Formata números no padrão brasileiro
function formatarNumero(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return "-";
    }

    return numero(valor).toLocaleString("pt-BR");
}

// Define classificação
function obterClassificacao(pontos) {
    if (pontos > 75) return "verde";
    if (pontos > 50) return "amarelo";
    if (pontos > 25) return "laranja";
    return "vermelho";
}

// Atualiza indicadores
function carregarIndicadores(dados) {
    const cartoes = document.querySelectorAll(".indicadores .cartao");

    if (cartoes[0]) {
        cartoes[0].querySelector("strong").textContent =
            formatarNumero(dados.relatorio.total_municipios);
    }

    const primeiro = dados.municipios[0];

    if (primeiro && cartoes[1]) {
        cartoes[1].querySelector("strong").textContent =
            primeiro.municipio;

        cartoes[1].querySelector("small").textContent =
            `${formatarNumero(primeiro.total_pontos)} pontos`;
    }

    if (cartoes[2]) {
        cartoes[2].querySelector("strong").textContent =
            formatarNumero(dados.indicadores.total_solicitacoes);

        cartoes[2].querySelector("small").textContent =
            `${formatarNumero(dados.indicadores.total_atendidas)} solicitações atendidas`;
    }
}

// Cria as linhas da tabela
function carregarTabela(lista) {
    tabela.innerHTML = "";

    if (lista.length === 0) {
        tabela.innerHTML = `
            <tr>
                <td colspan="9">Nenhum município encontrado.</td>
            </tr>
        `;
        return;
    }

    lista.forEach(municipio => {
        const linha = document.createElement("tr");

        const classificacao = obterClassificacao(
            numero(municipio.total_pontos)
        );

        const valores = [
            municipio.posicao,
            municipio.municipio,
            formatarNumero(municipio.documentos_habilitados),
            municipio.indice_atendimento_pontos ?? "-",
            municipio.tempo_analise ?? "-",
            municipio.total_pontos ?? "-",
            formatarNumero(municipio.solicitacoes),
            formatarNumero(municipio.solicitacoes_atendidas),
            municipio.indice_atendimento ?? "-"
        ];

        valores.forEach((valor, indice) => {
            const celula = document.createElement("td");

            celula.textContent = valor;

            if (indice === 5) {
                celula.classList.add("total", classificacao);
            }

            linha.appendChild(celula);
        });

        tabela.appendChild(linha);
    });
}

// Cria uma barra horizontal
function criarBarra(nome, valor, maximo, classe, sufixo = "") {
    const percentual = maximo > 0
        ? Math.max(0, Math.min(100, (valor / maximo) * 100))
        : 0;

    return `
        <div class="item-grafico">
            <div class="cabecalho-barra">
                <span class="nome-municipio">${nome}</span>
                <span class="valor-barra">
                    ${formatarNumero(valor)}${sufixo}
                </span>
            </div>

            <div class="fundo-barra">
                <div
                    class="barra-valor ${classe}"
                    style="width: ${percentual}%"
                ></div>
            </div>
        </div>
    `;
}

// Gráfico 1: dez municípios com maior pontuação
function carregarGraficoRanking() {
    const elemento = document.getElementById("grafico-ranking");

    const melhores = [...municipios]
        .sort((a, b) =>
            numero(b.total_pontos) - numero(a.total_pontos)
        )
        .slice(0, 10);

    const maximo = Math.max(
        ...melhores.map(m => numero(m.total_pontos)),
        1
    );

    elemento.innerHTML = melhores.map(municipio => {
        const pontos = numero(municipio.total_pontos);

        return criarBarra(
            municipio.municipio,
            pontos,
            maximo,
            obterClassificacao(pontos),
            " pontos"
        );
    }).join("");
}

// Gráfico 2: solicitações recebidas e atendidas
function carregarGraficoSolicitacoes() {
    const elemento = document.getElementById("grafico-solicitacoes");

    const maiores = [...municipios]
        .sort((a, b) =>
            numero(b.solicitacoes) - numero(a.solicitacoes)
        )
        .slice(0, 10);

    const maximo = Math.max(
        ...maiores.map(m => numero(m.solicitacoes)),
        1
    );

    elemento.innerHTML = maiores.map(municipio => {
        const recebidas = numero(municipio.solicitacoes);
        const atendidas = numero(municipio.solicitacoes_atendidas);

        return `
            <div class="item-grafico">
                <div class="cabecalho-barra">
                    <span class="nome-municipio">
                        ${municipio.municipio}
                    </span>
                    <span class="valor-barra">
                        ${formatarNumero(recebidas)}
                    </span>
                </div>

                <div class="comparativo-barras">
                    <div class="fundo-barra">
                        <div
                            class="barra-valor barra-recebidas"
                            style="width: ${Math.max(0, Math.min(100, recebidas / maximo * 100))}%"
                        ></div>
                    </div>

                    <div class="fundo-barra">
                        <div
                            class="barra-valor barra-atendidas"
                            style="width: ${Math.max(0, Math.min(100, atendidas / maximo * 100))}%"
                        ></div>
                    </div>
                </div>

                <div class="cabecalho-barra">
                    <span class="valor-barra">
                        Atendidas: ${formatarNumero(atendidas)}
                    </span>
                    <span></span>
                </div>
            </div>
        `;
    }).join("");
}

// Gráfico 3: melhores índices de atendimento
function carregarGraficoIndice() {
    const elemento = document.getElementById("grafico-indice");

    const melhores = [...municipios]
        .filter(m => m.indice_atendimento !== null &&
                     m.indice_atendimento !== undefined &&
                     m.indice_atendimento !== "")
        .sort((a, b) =>
            numero(b.indice_atendimento) -
            numero(a.indice_atendimento)
        )
        .slice(0, 10);

    elemento.innerHTML = melhores.map(municipio => {
        const indice = numero(municipio.indice_atendimento);

        return criarBarra(
            municipio.municipio,
            indice,
            100,
            indice > 75 ? "verde" :
            indice > 50 ? "amarelo" :
            indice > 25 ? "laranja" : "vermelho",
            "%"
        );
    }).join("");

    if (melhores.length === 0) {
        elemento.textContent = "Não há índices disponíveis.";
    }
}

// Atualiza os três gráficos
function carregarGraficos() {
    carregarGraficoRanking();
    carregarGraficoSolicitacoes();
    carregarGraficoIndice();
}

// Aplica os filtros
function aplicarFiltros() {
    const texto = pesquisa.value.toLowerCase().trim();
    const classificacaoSelecionada = filtroClassificacao.value;

    const resultado = municipios.filter(municipio => {
        const nomeCorresponde = municipio.municipio
            .toLowerCase()
            .includes(texto);

        const classificacao = obterClassificacao(
            numero(municipio.total_pontos)
        );

        const classificacaoCorresponde =
            classificacaoSelecionada === "" ||
            classificacao === classificacaoSelecionada;

        return nomeCorresponde && classificacaoCorresponde;
    });

    carregarTabela(resultado);
}

// Carrega o JSON
async function iniciarPainel() {
    try {
        const resposta = await fetch("./data/dados.json");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar data/dados.json");
        }

        const dados = await resposta.json();

        municipios = dados.municipios;

        carregarIndicadores(dados);
        carregarTabela(municipios);
        carregarGraficos();

    } catch (erro) {
        console.error("Erro ao carregar o painel:", erro);

        tabela.innerHTML = `
            <tr>
                <td colspan="9">
                    Erro ao carregar os dados.
                    Verifique o arquivo data/dados.json.
                </td>
            </tr>
        `;

        document.querySelectorAll(".grafico-barras").forEach(grafico => {
            grafico.textContent = "Não foi possível carregar os gráficos.";
        });
    }
}

// Eventos dos filtros
pesquisa.addEventListener("input", aplicarFiltros);
filtroClassificacao.addEventListener("change", aplicarFiltros);

// Inicia o painel
iniciarPainel();
