const express = require("express");
const conexao = require("./database");
const bcrypt = require("bcrypt");

const app = express();
const PORTA = 3000;

// Permite receber informações em JSON
app.use(express.json());

// Permite acessar os arquivos HTML, CSS e JavaScript
app.use(express.static("tela"));

// Testar se o servidor está funcionando
app.get("/api/status", (req, res) => {
  res.json({
    mensagem: "Servidor da Agenda Escolar funcionando!",
  });
});

// Testar a conexão com o MySQL
app.get("/api/banco", async (req, res) => {
  try {
    const [resultado] = await conexao.query("SELECT 1");

    res.json({
      mensagem: "Conexão com o MySQL realizada com sucesso!",
    });
  } catch (erro) {
    console.error(erro);

    res.status(500).json({
      mensagem: "Erro ao conectar com o banco de dados.",
    });
  }
});

// CADASTRAR ALUNO
app.post("/api/cadastro", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({
      mensagem: "Preencha todos os campos!",
    });
  }

  try {
    // Verifica se o e-mail já está cadastrado
    const [alunos] = await conexao.query(
      "SELECT id FROM alunos WHERE email = ?",
      [email],
    );

    if (alunos.length > 0) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado!",
      });
    }

    // Protege a senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Insere o aluno no banco de dados
    await conexao.query(
      "INSERT INTO alunos (nome, email, senha) VALUES (?, ?, ?)",
      [nome, email, senhaHash],
    );

    res.status(201).json({
      mensagem: "Cadastro realizado com sucesso!",
    });
  } catch (erro) {
    console.error("ERRO NO CADASTRO:", erro);

    res.status(500).json({
      mensagem: "Erro ao realizar o cadastro.",
    });
  }
});

// LOGIN DO ALUNO
app.post("/api/login", async (req, res) => {
  const { email, senha } = req.body;

  // Verifica se os campos foram preenchidos
  if (!email || !senha) {
    return res.status(400).json({
      mensagem: "Preencha todos os campos!",
    });
  }

  try {
    // Busca o aluno no banco de dados
    const [alunos] = await conexao.query(
      "SELECT * FROM alunos WHERE email = ?",
      [email],
    );

    // Verifica se o aluno existe
    if (alunos.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    const aluno = alunos[0];

    // Compara a senha digitada com a senha protegida
    const senhaCorreta = await bcrypt.compare(senha, aluno.senha);

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    // Retorna os dados do aluno
    res.json({
      mensagem: "Login realizado com sucesso!",
      usuario: {
        id: aluno.id,
        nome: aluno.nome,
        email: aluno.email,
      },
    });

  } catch (erro) {
    console.error("ERRO NO LOGIN:", erro);

    res.status(500).json({
      mensagem: "Erro ao realizar o login.",
    });
  }
});

// Iniciar servidor
app.listen(PORTA, "0.0.0.0", () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
});