var database = require("../database/config");

function registrar(idUsuario, tipoQuiz, acertos) {

    var instrucaoSql = `
        INSERT INTO tentativa_quiz (fk_usuario, tipo_quiz, acertos)
        VALUES (?, ?, ?);
    `;

    return database.executar(instrucaoSql, [idUsuario, tipoQuiz, acertos]);
}

function listarPorUsuario(idUsuario) {

    var instrucaoSql = `
        SELECT
            id,
            tipo_quiz AS tipoQuiz,
            acertos,
            data_hora AS dataHora
        FROM tentativa_quiz
        WHERE fk_usuario = ?
        ORDER BY id ASC;
    `;

    return database.executar(instrucaoSql, [idUsuario]);
}

module.exports = {
    registrar,
    listarPorUsuario
};