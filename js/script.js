const formZerar = document.getElementById("form-zerar");
const caixaFeedback = document.getElementById("caixa-feedback");
const btnLimpar = document.getElementById("btn-limpar");

formZerar.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nomeJogador = document.getElementById("nome-jogador").value.trim();
    const valorVaras = document.getElementById("varas-blaze").value.trim();
    const valorPerolas = document.getElementById("perolas-end").value.trim();
    const valorEncaixes = document.getElementById("encaixes-prontos").value.trim();
    const dificuldade = document.getElementById("dificuldade").value;
    const incluirMargem = document.getElementById("margem-seguranca").checked;

    const erros = [];

    // 1. Validação do nome do jogador ou mundo
    if (nomeJogador.length < 2) {
        erros.push("Informe o nome do jogador ou do mundo (mínimo de 2 caracteres).");
    }

    // 2. Validação numérica das Varas de Blaze
    const varasBlaze = Number(valorVaras);
    if (valorVaras === "" || !Number.isInteger(varasBlaze) || varasBlaze < 0 || varasBlaze > 64) {
        erros.push("As Varas de Blaze devem ser um número inteiro entre 0 e 64.");
    }

    // 3. Validação numérica das Pérolas do End
    const perolasEnd = Number(valorPerolas);
    if (valorPerolas === "" || !Number.isInteger(perolasEnd) || perolasEnd < 0 || perolasEnd > 64) {
        erros.push("As Pérolas do End devem ser um número inteiro entre 0 e 64.");
    }

    // 4. Validação dos encaixes já preenchidos no Portal do End (máximo 11, pois 12 já abre o portal)
    const encaixesProntos = Number(valorEncaixes);
    if (valorEncaixes === "" || !Number.isInteger(encaixesProntos) || encaixesProntos < 0 || encaixesProntos > 11) {
        erros.push("Os olhos já encaixados no portal devem ser um número inteiro entre 0 e 11.");
    }

    if (erros.length > 0) {
        exibirErros(erros);
        return;
    }

    // 5. Cálculos dos itens necessários para zerar
    // Cada Vara de Blaze rende 2 Pós de Blaze; cada Olho de Ender usa 1 Pó + 1 Pérola.
    const posDeBlazeDisponiveis = varasBlaze * 2;
    const olhosPossiveisAgora = Math.min(posDeBlazeDisponiveis, perolasEnd);

    const olhosBaseFaltando = 12 - encaixesProntos;
    const reserva = incluirMargem ? 3 : 0;
    const metaTotalOlhos = olhosBaseFaltando + reserva;

    const olhosQueFaltamFabricar = Math.max(0, metaTotalOlhos - olhosPossiveisAgora);
    const perolasFaltando = Math.max(0, metaTotalOlhos - perolasEnd);
    const posFaltando = Math.max(0, metaTotalOlhos - posDeBlazeDisponiveis);
    const varasFaltando = Math.ceil(posFaltando / 2);

    // Cálculo de recomendação de flechas conforme a dificuldade
    let flechasRecomendadas = 48;
    let dicaDificuldade = "Leve armadura de ferro ou diamante e um balde de água para evitar dano de queda.";

    if (dificuldade === "normal") {
        flechasRecomendadas = 64;
        dicaDificuldade = "Leve 1 pack de flechas para os Cristais do End, balde de água e maçãs douradas.";
    } else if (dificuldade === "dificil") {
        flechasRecomendadas = 96;
        dicaDificuldade = "Na dificuldade Difícil, leve poções de queda lenta, frascos vazios para coletar o bafo do dragão e armadura encantada.";
    }

    exibirResultado({
        nomeJogador,
        metaTotalOlhos,
        olhosPossiveisAgora,
        olhosQueFaltamFabricar,
        perolasFaltando,
        varasFaltando,
        flechasRecomendadas,
        dicaDificuldade
    });
});

btnLimpar.addEventListener("click", function () {
    caixaFeedback.className = "feedback oculto";
    caixaFeedback.innerHTML = "";
});

function exibirErros(listaErros) {
    caixaFeedback.className = "feedback erro";

    const itensHtml = listaErros.map(function (erro) {
        return `<li>${erro}</li>`;
    }).join("");

    caixaFeedback.innerHTML = `
        <h3>Não foi possível calcular. Corrija os seguintes erros:</h3>
        <ul>${itensHtml}</ul>
    `;
}

function exibirResultado(dados) {
    caixaFeedback.className = "feedback sucesso";

    const statusItens = dados.olhosQueFaltamFabricar === 0
        ? "<strong>Você já tem materiais suficientes para abrir o Portal do End!</strong>"
        : `Faltam <strong>${dados.olhosQueFaltamFabricar} Olho(s) de Ender</strong> para atingir sua meta de ${dados.metaTotalOlhos} olho(s).`;

    caixaFeedback.innerHTML = `
        <h3>Plano de Batalha de ${escapeHtml(dados.nomeJogador)}</h3>
        <div class="resumo-status">
            <p>${statusItens}</p>
            <p>Olhos que você já consegue fabricar agora: <strong>${dados.olhosPossiveisAgora}</strong></p>
        </div>
        <ul>
            <li><strong>Pérolas do End ainda necessárias:</strong> ${dados.perolasFaltando} unidade(s)</li>
            <li><strong>Varas de Blaze ainda necessárias:</strong> ${dados.varasFaltando} unidade(s) (cada vara rende 2 Pós de Blaze)</li>
            <li><strong>Munição recomendada para os Cristais:</strong> ${dados.flechasRecomendadas} flechas</li>
        </ul>
        <p style="margin-top: 0.75rem;"><strong>Dica de combate:</strong> ${dados.dicaDificuldade}</p>
    `;
}

function escapeHtml(texto) {
    const mapa = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };
    return texto.replace(/[&<>"']/g, function (letra) {
        return mapa[letra];
    });
}