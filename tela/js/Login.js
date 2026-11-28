// LOGIN
document.getElementById("formLogin").addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("emailLogin").value.trim().toLowerCase();
    const senha = document.getElementById("senhaLogin").value;

    const mensagem = document.getElementById("mensagemLogin");

    try {
        // Enviar informações para o servidor
        const resposta = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        // Receber resposta do servidor
        const dados = await resposta.json();

        // Verificar se ocorreu algum erro
        if (!resposta.ok) {
            mensagem.textContent = dados.mensagem;
            mensagem.className = "mensagem erro";
            return;
        }

        // Salvar os dados do usuário conectado
        localStorage.setItem(
            "usuarioAtual",
            JSON.stringify(dados.usuario)
        );

        // Abrir a agenda
        window.location.href = "agenda.html";

    } catch (erro) {
        console.error(erro);

        mensagem.textContent = "Erro ao realizar o login.";
        mensagem.className = "mensagem erro";
    }
});