-- Arquivo de apoio, caso você queira criar tabelas como as aqui criadas para a API funcionar.
-- Você precisa executar os comandos no banco de dados para criar as tabelas,
-- ter este arquivo aqui não significa que a tabela em seu BD estará como abaixo!

/*
comandos para mysql server
*/
-- 2. (Opcional) Cria o banco de dados de destino
CREATE DATABASE LetsV;

USE LetsV;

CREATE TABLE usuario (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(80) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    posicao ENUM('levantador', 'ponteiro', 'central', 'oposto', 'libero', 'torcedor') NOT NULL,
    senha CHAR(60) NOT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tentativa_quiz (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fk_usuario INT NOT NULL,
    tipo_quiz ENUM('principal', 'situacoes', 'posicoes') NOT NULL,
    acertos INT NOT NULL,
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_tentativa_quiz_acertos
        CHECK (acertos BETWEEN 0 AND 10),
    CONSTRAINT fk_tentativa_quiz_usuario
        FOREIGN KEY (fk_usuario) REFERENCES usuario(id)
);
