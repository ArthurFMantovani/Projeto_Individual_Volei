var tentativaModel = require("../models/tentativaModel");

var TIPOS_PERMITIDOS = ["principal", "situacoes", "posicoes"];

function registrar(req, res) {

    var idUsuario = Number(req.body.idUsuarioServer);
    var tipoQuiz = req.body.tipoQuizServer;
    var acertos = Number(req.body.acertosServer);

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).json({ mensagem: "Usuário inválido." });
    }

    if (!TIPOS_PERMITIDOS.includes(tipoQuiz)) {
        return res.status(400).json({ mensagem: "Tipo de quiz inválido." });
    }

    if (!Number.isInteger(acertos) || acertos < 0 || acertos > 10) {
        return res.status(400).json({ mensagem: "O número de acertos deve ficar entre 0 e 10." });
    }

    tentativaModel.registrar(idUsuario, tipoQuiz, acertos)
        .then(function (resultado) {
            return res.status(201).json({
                mensagem: "Tentativa registrada com sucesso!",
                id: resultado.insertId
            });
        })
        .catch(function (erro) {
            console.error("Erro ao registrar tentativa:", erro);

            if (erro.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(404).json({ mensagem: "Usuário não encontrado." });
            }

            return res.status(500).json({ mensagem: "Erro ao salvar a tentativa no banco de dados." });
        });
}

function listar(req, res) {

    var idUsuario = Number(req.params.idUsuario);

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).json({ mensagem: "Usuário inválido." });
    }

    tentativaModel.listarPorUsuario(idUsuario)
        .then(function (resultado) {
            return res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.error("Erro ao listar tentativas:", erro);
            return res.status(500).json({ mensagem: "Erro ao buscar as tentativas." });
        });
}

module.exports = {
    registrar,
    listar
};