📋 Visão Geral do Sistema
O projeto combina duas frentes principais:

Frontend Dinâmico: Captura e validação automática de endereços via API ViaCEP conforme o usuário digita.

Backend (Supabase): Regras de negócio rigorosas para garantir que apenas clientes de cidades atendidas sejam cadastrados e gestão inteligente de agendamentos.

🛠️ Funcionalidades Principais
1. Validação e Preenchimento Automático (CEP)
O sistema utiliza a função buscarCep para melhorar a experiência do usuário.

Feedback em Tempo Real: Enquanto o usuário digita o CEP, os campos de endereço mostram um estado de carregamento (...).

Tratamento de Erros: Exibe mensagens visuais caso o CEP seja inválido ou não encontrado.

Limpeza Automática: Caso o CEP seja apagado ou esteja incorreto, os campos de endereço são limpos instantaneamente para evitar dados inconsistentes.

2. Regra de Negócio: Cidades Atendidas
Diferente de um cadastro comum, o sistema possui uma trava de segurança geográfica.

Cidades Permitidas: Macaé, Rio das Ostras e Casimiro de Abreu.

Filtro Antes do Cadastro: Antes de enviar os dados ao Supabase, a função cadastrarClienteComEndereco verifica se a localidade retornada pelo ViaCEP está na lista de permissões. Se estiver fora da área de cobertura, o processo é interrompido com um erro informativo.

3. Persistência de Dados Relacional
O cadastro é realizado de forma encadeada para manter a integridade do banco:

Tabela Clientes: Registra primeiro o nome e telefone.

Tabela Endereços: Utiliza o ID gerado automaticamente para o cliente e vincula os dados detalhados da rua, bairro e cidade.

4. Gestão de Agendamentos (CRUD)
O código oferece ferramentas para o controle do dia a dia do Petshop:

Leitura Filtrada: Permite listar agendamentos específicos (ex: apenas "Banho") trazendo automaticamente os dados do dono (nome e telefone) através de consultas relacionadas.

Limpeza Automática (Housekeeping): Uma função dedicada remove agendamentos que já passaram da data atual, mantendo o banco de dados leve e organizado.

🚀 Fluxo de Funcionamento
O usuário digita o CEP no formulário.

O sistema preenche Rua, Bairro e Cidade automaticamente.

Ao clicar em "Cadastrar", o código valida se a cidade é atendida pelo Petshop.

Se validado, cria o registro do cliente e o endereço vinculado no Supabase.

O administrador pode listar os serviços agendados ou deletar registros antigos para organizar a agenda.
