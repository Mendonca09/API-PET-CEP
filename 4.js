// --- CONFIGURAÇÃO ---
const { createClient } = supabase; // Certifique-se de carregar o script do Supabase
const _supabase = createClient('INSIRA SUA URL', 'INSIRA SUA KEY');

// Lista de cidades atendidas pelo Petshop
const CIDADES_ATENDIDAS = ["Macaé", "Rio das Ostras", "Casimiro de Abreu"];

// --- 1. FUNÇÃO DE BUSCA (VIACEP) ---
async function obterDadosPorCep(cep) {
    const cepLimpo = cep.replace(/\D/g, '');
    if (cepLimpo.length !== 8) throw new Error("CEP inválido");

    const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    const data = await response.json();
    
    if (data.erro) return null;
    return data;
}

// --- 2. CREATE COM PARÂMETRO E VALIDAÇÃO ---
async function cadastrarClienteComEndereco(nome, telefone, cepRaw) {
    try {
        // Busca os dados do CEP antes de inserir
        const infoEndereco = await obterDadosPorCep(cepRaw);

        if (!infoEndereco) {
            throw new Error("Endereço não encontrado para este CEP.");
        }

        // Validação de Regra de Negócio: Cidade atendida
        if (!CIDADES_ATENDIDAS.includes(infoEndereco.localidade)) {
            throw new Error(`Desculpe, não atendemos em domicílio na cidade: ${infoEndereco.localidade}`);
        }

        // A. Inserir Cliente
        const { data: cliente, error: errCli } = await _supabase
            .from('clientes')
            .insert([{ nome, telefone }])
            .select()
            .single();

        if (errCli) throw errCli;

        // B. Inserir Endereço vinculado ao Cliente
        const { error: errEnd } = await _supabase
            .from('enderecos_clientes')
            .insert([{
                cliente_id: cliente.id,
                cep: infoEndereco.cep,
                rua: infoEndereco.logradouro,
                bairro: infoEndereco.bairro,
                cidade: infoEndereco.localidade
            }]);

        if (errEnd) throw errEnd;

        console.log("✅ Cadastro realizado com sucesso em cidade atendida!");
        return { cliente, endereco: infoEndereco };

    } catch (error) {
        console.error("❌ Erro no cadastro:", error.message);
        throw error;
    }
}

// --- 3. READ: LISTAR COM FILTRO (QUERY PARAMS) ---
async function listarAgendamentos(servicoFiltro = null) {
    let query = _supabase
        .from('agendamentos')
        .select(`
            id, servico, data,
            clientes ( nome, telefone )
        `);

    if (servicoFiltro) {
        query = query.eq('servico', servicoFiltro);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

// --- 4. DELETE: REMOVER ANTIGOS ---
async function removerAgendamentosAntigos() {
    const agora = new Date().toISOString();

    const { data, error } = await _supabase
        .from('agendamentos')
        .delete()
        .lt('data', agora); // Menor que o momento atual

    if (error) throw error;
    console.log("🧹 Agendamentos passados limpos com sucesso.");
}

// --- EXEMPLOS DE EXECUÇÃO ---

/* // 1. Testando cadastro (Vai dar erro se a cidade do CEP não estiver na lista)
cadastrarClienteComEndereco("Rex Dono", "22988887777", "27910-000");

// 2. Buscando apenas Banho
listarAgendamentos("Banho").then(res => console.log("Agendamentos de Banho:", res));

// 3. Faxina no banco
removerAgendamentosAntigos();
*/