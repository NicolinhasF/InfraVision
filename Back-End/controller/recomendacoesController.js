const recomendacoesModel = require('../models/recomendacoesModel');
const { gerarRecomendacoes } = require('../services/aiService');

const CAMPOS_PERCENTUAIS = ['cpu_percent', 'memoria_percent', 'disco_percent'];
const CAMPOS_METRICAS = [
    ...CAMPOS_PERCENTUAIS,
    'rede_mbps',
    'latencia_ms',
];

function normalizarMetricas(linhas) {
    return linhas.map((linha) => {
        const metrica = {
            componente_id: Number(linha.componente_id),
            componente: linha.componente,
            registrado_em: linha.registrado_em,
        };

        for (const campo of CAMPOS_METRICAS) {
            const valor = linha[campo] === null || linha[campo] === undefined
                ? null
                : Number(linha[campo]);
            const valido = Number.isFinite(valor) &&
                (CAMPOS_PERCENTUAIS.includes(campo)
                    ? valor >= 0 && valor <= 100
                    : valor >= 0);

            metrica[campo] = valido ? valor : null;
        }

        return metrica;
    }).filter((metrica) => CAMPOS_METRICAS.some((campo) => metrica[campo] !== null));
}

function descreverErroIA(erro) {
    const status = Number(erro.status || erro.statusCode);

    if (status === 401) {
        return {
            codigo: 'GROQ_401',
            mensagem: 'A Groq recusou a chave da API. Confira se GROQ_API_KEY está válida.',
        };
    }

    if (status === 403) {
        return {
            codigo: 'GROQ_403',
            mensagem: 'A chave da Groq não tem permissão para usar este modelo.',
        };
    }

    if (status === 404) {
        return {
            codigo: 'GROQ_404',
            mensagem: 'O modelo configurado não foi encontrado pela Groq. Confira GROQ_MODEL.',
        };
    }

    if (status === 429) {
        return {
            codigo: 'GROQ_429',
            mensagem: 'A Groq atingiu o limite de requisições ou de uso da conta. Tente novamente mais tarde.',
        };
    }

    if (status >= 500) {
        return {
            codigo: `GROQ_${status}`,
            mensagem: 'O serviço da Groq está indisponível no momento. Tente novamente mais tarde.',
        };
    }

    if (status === 400) {
        return {
            codigo: 'GROQ_400',
            mensagem: 'A Groq rejeitou o formato da solicitação. Confira o modelo e o formato de saída configurados.',
        };
    }

    if (erro.message === 'A variável GROQ_API_KEY não está configurada no arquivo .env.') {
        return {
            codigo: 'GROQ_SEM_CHAVE',
            mensagem: erro.message,
        };
    }

    if (/^A Groq (?:retornou|não retornou)/.test(erro.message)) {
        return {
            codigo: 'GROQ_RESPOSTA_INVALIDA',
            mensagem: erro.message,
        };
    }

    return {
        codigo: 'GROQ_ERRO',
        mensagem: 'Não foi possível consultar a Groq. Verifique a conexão e o log do back-end.',
    };
}

const recomendacoesController = {
    listar: async (req, res) => {
        try {
            const dados = await recomendacoesModel.listar();
            return res.status(200).json({
                total: dados.length,
                dados,
                justificativa: dados[0]?.justificativa ||
                    'As recomendações são baseadas nas métricas e análises registradas no banco de dados.',
            });
        } catch (erro) {
            console.error('Erro ao carregar recomendações:', erro.message);
            return res.status(500).json({
                erro: 'Não foi possível carregar as recomendações.',
            });
        }
    },

    gerar: async (req, res) => {
        let metricas;

        try {
            const linhas = await recomendacoesModel.buscarMetricasRecentes();
            metricas = normalizarMetricas(linhas);

            if (metricas.length === 0) {
                return res.status(422).json({
                    erro: 'Não existem métricas suficientes para gerar recomendações confiáveis.',
                });
            }
        } catch (erro) {
            console.error('Erro ao consultar métricas para recomendações:', erro.message);
            return res.status(500).json({
                erro: 'Não foi possível consultar as métricas para gerar recomendações.',
            });
        }

        let analises;
        try {
            analises = await recomendacoesModel.buscarAnalisesRecentes(
                metricas.map((item) => item.componente_id)
            );
        } catch (erro) {
            console.error('Erro ao consultar análises para recomendações:', erro.message);
            return res.status(500).json({
                erro: 'Não foi possível consultar as análises existentes.',
            });
        }

        try {
            if (!(await recomendacoesModel.temEstruturaPersistencia())) {
                return res.status(503).json({
                    erro: 'A geração de recomendações ainda não está preparada no banco. Execute Back-End/database/migration_recomendacoes.sql.',
                });
            }
        } catch (erro) {
            console.error('Erro ao verificar a estrutura das recomendações:', erro.message);
            return res.status(500).json({
                erro: 'Não foi possível verificar a estrutura necessária para salvar recomendações.',
            });
        }

        let resultadoIA;
        try {
            resultadoIA = await gerarRecomendacoes(metricas, analises);
        } catch (erro) {
            const diagnostico = descreverErroIA(erro);
            console.error('Erro ao gerar recomendações com IA:', {
                codigo: diagnostico.codigo,
                status: erro.status || erro.statusCode || null,
                mensagem: erro.message,
            });
            return res.status(502).json({
                erro: diagnostico.mensagem,
                codigo: diagnostico.codigo,
            });
        }

        try {
            await recomendacoesModel.salvarTodas(
                resultadoIA.recomendacoes,
                resultadoIA.modelo,
                resultadoIA.justificativa
            );

            const dados = await recomendacoesModel.listar();
            return res.status(200).json({
                total: resultadoIA.recomendacoes.length,
                dados,
                justificativa: resultadoIA.justificativa,
            });
        } catch (erro) {
            console.error('Erro ao salvar recomendações:', erro.message);
            return res.status(500).json({
                erro: 'As recomendações foram geradas, mas não puderam ser salvas.',
            });
        }
    },
};

module.exports = recomendacoesController;
