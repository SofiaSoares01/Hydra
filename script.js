// ==========================================
// HYDRA - CONTROLE DE HIDRATAÇÃO
// ==========================================


// ------------------------------------------
// DADOS
// ------------------------------------------

let dados = JSON.parse(
    localStorage.getItem("hydraDados")
) || {
    meta: 2000,
    consumo: 0,
    registros: [],
    historico: {}
};


// ------------------------------------------
// DATA ATUAL
// ------------------------------------------

function obterData() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(
        hoje.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        hoje.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}


// ------------------------------------------
// SALVAR
// ------------------------------------------

function salvar() {

    localStorage.setItem(
        "hydraDados",
        JSON.stringify(dados)
    );
}


// ------------------------------------------
// ADICIONAR ÁGUA
// ------------------------------------------

function adicionarAgua(quantidade) {

    if (quantidade <= 0) {
        return;
    }

    dados.consumo += quantidade;

    const horario = new Date().toLocaleTimeString(
        "pt-BR",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

    dados.registros.push({
        quantidade: quantidade,
        horario: horario
    });

    atualizarHistorico();

    salvar();

    atualizarTela();

    verificarMeta();
}


// ------------------------------------------
// QUANTIDADE PERSONALIZADA
// ------------------------------------------

function adicionarPersonalizado() {

    const campo = document.getElementById(
        "quantidadePersonalizada"
    );

    const quantidade = Number(campo.value);

    if (!quantidade || quantidade <= 0) {

        alert(
            "Digite uma quantidade válida em ml."
        );

        return;
    }

    adicionarAgua(quantidade);

    campo.value = "";
}


// ------------------------------------------
// ALTERAR META
// ------------------------------------------

function alterarMeta() {

    const campo = document.getElementById(
        "novaMeta"
    );

    const novaMeta = Number(campo.value);

    if (!novaMeta || novaMeta <= 0) {

        alert(
            "Digite uma meta válida."
        );

        return;
    }

    dados.meta = novaMeta;

    campo.value = "";

    salvar();

    atualizarTela();

    alert(
        "Sua nova meta foi salva! 🎯"
    );
}


// ------------------------------------------
// ATUALIZAR TELA
// ------------------------------------------

function atualizarTela() {

    document.getElementById(
        "consumo"
    ).textContent =
        dados.consumo + " ml";


    document.getElementById(
        "metaTexto"
    ).textContent =
        dados.meta + " ml";


    let porcentagem =
        (dados.consumo / dados.meta) * 100;


    if (porcentagem > 100) {
        porcentagem = 100;
    }


    document.getElementById(
        "porcentagem"
    ).textContent =
        Math.round(porcentagem) + "%";


    document.getElementById(
        "barraProgresso"
    ).style.width =
        porcentagem + "%";


    atualizarMensagem();

    atualizarHistorico();

    atualizarHistoricoDias();
}


// ------------------------------------------
// MENSAGENS
// ------------------------------------------

function atualizarMensagem() {

    const mensagem =
        document.getElementById("mensagem");


    const porcentagem =
        (dados.consumo / dados.meta) * 100;


    if (dados.consumo === 0) {

        mensagem.textContent =
            "Comece registrando sua primeira água! 💧";

    }

    else if (porcentagem < 25) {

        mensagem.textContent =
            "Boa! Você começou. Continue se hidratando! 💙";

    }

    else if (porcentagem < 50) {

        mensagem.textContent =
            "Você está indo bem! Continue assim! 💧";

    }

    else if (porcentagem < 75) {

        mensagem.textContent =
            "Mais da metade do caminho! 🚀";

    }

    else if (porcentagem < 100) {

        mensagem.textContent =
            "Está quase lá! Continue! 💙";

    }

    else {

        mensagem.textContent =
            "Meta alcançada! Parabéns! 🎉💧";
    }
}


// ------------------------------------------
// VERIFICAR META
// ------------------------------------------

function verificarMeta() {

    if (dados.consumo >= dados.meta) {

        console.log(
            "Meta diária alcançada!"
        );
    }
}


// ------------------------------------------
// HISTÓRICO DO DIA
// ------------------------------------------

function atualizarHistorico() {

    const lista =
        document.getElementById("listaHoje");


    if (dados.registros.length === 0) {

        lista.innerHTML =
            '<p class="vazio">Nenhum registro ainda.</p>';

        return;
    }


    lista.innerHTML = "";


    const registrosInvertidos =
        [...dados.registros].reverse();


    registrosInvertidos.forEach(
        registro => {

            const div =
                document.createElement("div");

            div.className =
                "registro";


            div.innerHTML = `
                <span>💧 ${registro.quantidade} ml</span>
                <span>${registro.horario}</span>
            `;


            lista.appendChild(div);
        }
    );
}


// ------------------------------------------
// SALVAR HISTÓRICO DO DIA
// ------------------------------------------

function salvarDiaNoHistorico() {

    const data = obterData();

    dados.historico[data] =
        dados.consumo;

    salvar();
}


// ------------------------------------------
// HISTÓRICO DOS DIAS
// ------------------------------------------

function atualizarHistoricoDias() {

    const elemento =
        document.getElementById("historico");


    const historico =
        dados.historico;


    const datas =
        Object.keys(historico).reverse();


    if (datas.length === 0) {

        elemento.innerHTML =
            '<p class="vazio">Seu histórico aparecerá aqui.</p>';

        return;
    }


    elemento.innerHTML = "";


    datas.slice(0, 7).forEach(
        data => {

            const div =
                document.createElement("div");

            div.className = "dia";


            const partes =
                data.split("-");


            const dataFormatada =
                `${partes[2]}/${partes[1]}/${partes[0]}`;


            div.innerHTML = `
                <span>${dataFormatada}</span>
                <strong>${historico[data]} ml</strong>
            `;


            elemento.appendChild(div);
        }
    );
}


// ------------------------------------------
// REINICIAR DIA
// ------------------------------------------

function limparDia() {

    const confirmar =
        confirm(
            "Deseja realmente reiniciar o consumo de hoje?"
        );


    if (!confirmar) {
        return;
    }


    salvarDiaNoHistorico();


    dados.consumo = 0;

    dados.registros = [];


    salvar();

    atualizarTela();
}


// ------------------------------------------
// LEMBRETES
// ------------------------------------------

let intervaloLembrete = null;


const checkbox =
    document.getElementById(
        "ativarLembretes"
    );


checkbox.addEventListener(
    "change",
    configurarLembretes
);


function configurarLembretes() {

    const status =
        document.getElementById(
            "statusLembrete"
        );


    if (checkbox.checked) {

        if (
            "Notification" in window &&
            Notification.permission !== "granted"
        ) {

            Notification.requestPermission();
        }


        iniciarLembretes();


        status.textContent =
            "Lembretes ativados 🔔";

    }

    else {

        pararLembretes();

        status.textContent =
            "Lembretes desativados";
    }
}


// ------------------------------------------
// INICIAR LEMBRETES
// ------------------------------------------

function iniciarLembretes() {

    pararLembretes();


    const minutos =
        Number(
            document.getElementById(
                "intervalo"
            ).value
        );


    const tempo =
        minutos * 60 * 1000;


    intervaloLembrete =
        setInterval(
            mostrarLembrete,
            tempo
        );
}


// ------------------------------------------
// PARAR LEMBRETES
// ------------------------------------------

function pararLembretes() {

    if (intervaloLembrete) {

        clearInterval(
            intervaloLembrete
        );

        intervaloLembrete = null;
    }
}


// ------------------------------------------
// MOSTRAR LEMBRETE
// ------------------------------------------

function mostrarLembrete() {

    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {

        new Notification(
            "💧 Hydra",
            {
                body:
                    "Está na hora de lembrar da sua hidratação!"
            }
        );

    } else {

        alert(
            "💧 Está na hora de lembrar da sua hidratação!"
        );
    }
}


// ------------------------------------------
// MUDAR INTERVALO
// ------------------------------------------

document.getElementById(
    "intervalo"
).addEventListener(
    "change",
    function () {

        if (checkbox.checked) {

            iniciarLembretes();
        }
    }
);


// ------------------------------------------
// INICIALIZAÇÃO
// ------------------------------------------

atualizarTela();