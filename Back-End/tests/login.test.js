const assert = require('node:assert/strict');
const test = require('node:test');

const usuarioController = require('../controller/controller');
const usuarioModel = require('../models/models');

function criarResposta() {
    return {
        statusCode: null,
        body: null,
        status(codigo) {
            this.statusCode = codigo;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
}

test('rejeita alteração de senha com confirmação divergente sem consultar o modelo', async () => {
    const metodoOriginal = usuarioModel.alterarSenhaLogin;
    let consultado = false;
    usuarioModel.alterarSenhaLogin = async () => {
        consultado = true;
        return null;
    };

    try {
        const resposta = criarResposta();
        await usuarioController.AlterarSenhaLogin({
            body: {
                usuario: 'usuario',
                senhaAtual: 'senha-atual',
                novaSenha: 'nova-senha',
                confirmarSenha: 'outra-senha',
            },
        }, resposta);

        assert.equal(resposta.statusCode, 400);
        assert.equal(consultado, false);
    } finally {
        usuarioModel.alterarSenhaLogin = metodoOriginal;
    }
});

test('retorna 401 quando a senha atual não confere', async () => {
    const metodoOriginal = usuarioModel.alterarSenhaLogin;
    usuarioModel.alterarSenhaLogin = async () => null;

    try {
        const resposta = criarResposta();
        await usuarioController.AlterarSenhaLogin({
            body: {
                usuario: 'usuario',
                senhaAtual: 'senha-atual',
                novaSenha: 'nova-senha',
                confirmarSenha: 'nova-senha',
            },
        }, resposta);

        assert.equal(resposta.statusCode, 401);
    } finally {
        usuarioModel.alterarSenhaLogin = metodoOriginal;
    }
});

test('altera senha após validação e retorna o identificador da conta', async () => {
    const metodoOriginal = usuarioModel.alterarSenhaLogin;
    usuarioModel.alterarSenhaLogin = async (usuario, senhaAtual, novaSenha) => {
        assert.equal(usuario, 'usuario');
        assert.equal(senhaAtual, 'senha-atual');
        assert.equal(novaSenha, 'nova-senha');
        return { id: 7, usuario };
    };

    try {
        const resposta = criarResposta();
        await usuarioController.AlterarSenhaLogin({
            body: {
                usuario: ' usuario ',
                senhaAtual: 'senha-atual',
                novaSenha: 'nova-senha',
                confirmarSenha: 'nova-senha',
            },
        }, resposta);

        assert.equal(resposta.statusCode, 200);
        assert.equal(resposta.body.id, 7);
        assert.equal(resposta.body.usuario, 'usuario');
    } finally {
        usuarioModel.alterarSenhaLogin = metodoOriginal;
    }
});
