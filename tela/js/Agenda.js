
// DADOS DO USUÁRIO E DAS TAREFAS
let usuarioAtual = JSON.parse(localStorage.getItem("usuarioAtual"));
let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];

let tarefaEditando = null;

// Verificar se existe usuário conectado
if (!usuarioAtual) {
    window.location.href = "index.html";
}

// SALVAR DADOS
function salvarDados() {
    localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

// MOSTRAR MENSAGENS
function mostrarMensagem(elemento, texto, tipo) {
    elemento.textContent = texto;
    elemento.className = "mensagem " + tipo;
}

// SAIR
document.getElementById("botaoSair").addEventListener("click", function () {
    localStorage.removeItem("usuarioAtual");

    tarefaEditando = null;

    document.getElementById("formTarefa").reset();

    window.location.href = "index.html";
});

// CADASTRAR E EDITAR TAREFAS
document.getElementById("formTarefa").addEventListener("submit", function (e) {
    e.preventDefault();

    if (!usuarioAtual) {
        return;
    }

    const titulo = document.getElementById("tituloTarefa").value.trim();
    const tipo = document.getElementById("tipoTarefa").value;
    const data = document.getElementById("dataTarefa").value;
    const descricao = document.getElementById("descricaoTarefa").value.trim();
    const lembrete = document.getElementById("lembreteTarefa").checked;

    const mensagem = document.getElementById("mensagemTarefa");

    if (!titulo || !tipo || !data) {
        mostrarMensagem(mensagem, "Preencha todos os campos obrigatórios.", "erro");
        return;
    }

    const dataSelecionada = new Date(data + "T00:00:00");

    if (isNaN(dataSelecionada.getTime())) {
        mostrarMensagem(mensagem, "Informe uma data válida.", "erro");
        return;
    }

    if (tarefaEditando !== null) {
        const tarefa = tarefas.find(
            item => item.id === tarefaEditando && item.usuarioId === usuarioAtual.id
        );

        if (!tarefa) {
            mostrarMensagem(mensagem, "Tarefa não encontrada.", "erro");
            return;
        }

        tarefa.titulo = titulo;
        tarefa.tipo = tipo;
        tarefa.data = data;
        tarefa.descricao = descricao;
        tarefa.lembrete = lembrete;

        mostrarMensagem(mensagem, "Tarefa atualizada com sucesso!", "sucesso");

    } else {
        tarefas.push({
            id: Date.now(),
            usuarioId: usuarioAtual.id,
            titulo: titulo,
            tipo: tipo,
            data: data,
            descricao: descricao,
            lembrete: lembrete
        });

        mostrarMensagem(mensagem, "Tarefa cadastrada com sucesso!", "sucesso");
    }

    salvarDados();

    document.getElementById("formTarefa").reset();

    tarefaEditando = null;

    document.getElementById("tituloFormulario").textContent = "Nova tarefa";
    document.getElementById("botaoSalvar").textContent = "Salvar tarefa";
    document.getElementById("botaoCancelar").classList.add("escondido");

    carregarTarefas();

    setTimeout(() => {
        mensagem.textContent = "";
    }, 3000);
});

// CARREGAR E ORDENAR TAREFAS
function carregarTarefas() {
    const lista = document.getElementById("listaTarefas");

    lista.innerHTML = "";

    const minhasTarefas = tarefas
        .filter(tarefa => tarefa.usuarioId === usuarioAtual.id)
        .sort((a, b) => a.data.localeCompare(b.data));

    if (minhasTarefas.length === 0) {
        lista.innerHTML = `
            <p class="vazio">
                Você ainda não tem tarefas cadastradas
            </p>
        `;
        return;
    }

    minhasTarefas.forEach(tarefa => {
        const cartao = document.createElement("article");
        cartao.className = "cartao-tarefa";

        const titulo = document.createElement("h3");
        titulo.textContent = tarefa.titulo;

        const tipo = document.createElement("p");
        tipo.textContent = "Tipo: " + tarefa.tipo;

        const data = document.createElement("p");
        data.textContent = "Data de entrega: " + formatarData(tarefa.data);

        const descricao = document.createElement("p");
        descricao.textContent = tarefa.descricao
            ? "Descrição: " + tarefa.descricao
            : "Sem descrição.";

        cartao.appendChild(titulo);
        cartao.appendChild(tipo);
        cartao.appendChild(data);
        cartao.appendChild(descricao);

        if (tarefa.lembrete) {
            const status = document.createElement("p");
            status.className = "status-lembrete";
            status.textContent = "Lembrete solicitado";
            cartao.appendChild(status);

            const previa = document.createElement("p");
            previa.textContent =
                "Prévia: " + usuarioAtual.email +
                " | " + tarefa.titulo +
                " | " + formatarData(tarefa.data);

            cartao.appendChild(previa);
        }

        const acoes = document.createElement("div");
        acoes.className = "acoes";

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "botao-editar";

        botaoEditar.addEventListener("click", function () {
            editarTarefa(tarefa.id);
        });

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "botao-excluir";

        botaoExcluir.addEventListener("click", function () {
            excluirTarefa(tarefa.id);
        });

        acoes.appendChild(botaoEditar);
        acoes.appendChild(botaoExcluir);

        cartao.appendChild(acoes);
        lista.appendChild(cartao);
    });
}

// FORMATAR DATA
function formatarData(data) {
    const partes = data.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// EDITAR TAREFA
function editarTarefa(id) {
    const tarefa = tarefas.find(
        item => item.id === id && item.usuarioId === usuarioAtual.id
    );

    if (!tarefa) {
        return;
    }

    tarefaEditando = id;

    document.getElementById("tituloTarefa").value = tarefa.titulo;
    document.getElementById("tipoTarefa").value = tarefa.tipo;
    document.getElementById("dataTarefa").value = tarefa.data;
    document.getElementById("descricaoTarefa").value = tarefa.descricao;
    document.getElementById("lembreteTarefa").checked = tarefa.lembrete;

    document.getElementById("tituloFormulario").textContent = "Editar tarefa";
    document.getElementById("botaoSalvar").textContent = "Salvar alterações";
    document.getElementById("botaoCancelar").classList.remove("escondido");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// CANCELAR EDIÇÃO
document.getElementById("botaoCancelar").addEventListener("click", function () {
    tarefaEditando = null;

    document.getElementById("formTarefa").reset();

    document.getElementById("tituloFormulario").textContent = "Nova tarefa";
    document.getElementById("botaoSalvar").textContent = "Salvar tarefa";
    document.getElementById("botaoCancelar").classList.add("escondido");
});

// EXCLUIR TAREFA
function excluirTarefa(id) {
    const confirmar = confirm("Tem certeza que deseja excluir esta tarefa?");

    if (!confirmar) {
        return;
    }

    tarefas = tarefas.filter(
        tarefa => !(tarefa.id === id && tarefa.usuarioId === usuarioAtual.id)
    );

    salvarDados();
    carregarTarefas();
}

// CARREGAR TAREFAS AO ABRIR A AGENDA
carregarTarefas();
