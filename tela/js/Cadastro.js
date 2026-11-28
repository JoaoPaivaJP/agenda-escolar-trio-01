// CADASTRO
document.getElementById("formCadastro").addEventListener("submit", async function (e) {
    e.preventDefault();

    const nome = document.getElementById("nomeCadastro").value.trim();
    const email = document.getElementById("emailCadastro").value.trim().toLowerCase();
    const senha = document.getElementById("senhaCadastro").value;

    const mensagem = document.getElementById("mensagemCadastro");

    try {
        // Enviar informações para o servidor
        const resposta = await fetch("/api/cadastro", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome: nome,
                email: email,
                senha: senha
            })
        });

        // Receber a resposta do servidor
        const dados = await resposta.json();

        // Verificar se ocorreu algum erro
        if (!resposta.ok) {
            mensagem.textContent = dados.mensagem;
            mensagem.className = "mensagem erro";
            return;
        }

        // Exibir mensagem de sucesso
        mensagem.textContent = dados.mensagem;
        mensagem.className = "mensagem sucesso";

        document.getElementById("formCadastro").reset();

        // Voltar para o login
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1200);

    } catch (erro) {
        console.error(erro);

        mensagem.textContent = "Erro ao realizar o cadastro.";
        mensagem.className = "mensagem erro";
    }
});