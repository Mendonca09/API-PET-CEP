async function buscarCep(valor) {
    const cep = valor.replace(/\D/g, '');
    const erroSpan = document.getElementById('cep-error');
    const campos = { logradouro: 'logradouro', bairro: 'bairro', localidade: 'cidade', uf: 'uf' };

    // Reset de estado
    erroSpan.style.display = 'none';
    if (cep.length !== 8) return (cep.length > 0 && (erroSpan.style.display = 'block'));

    // Feedback visual rápido
    Object.values(campos).forEach(id => document.getElementById(id).value = "...");

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) throw new Error();

        // Preenchimento dinâmico
        Object.entries(campos).forEach(([key, id]) => {
            document.getElementById(id).value = data[key];
        });

    } catch {
        erroSpan.style.display = 'block';
        limparCampos();
    }
}

function limparCampos() {
    ['logradouro', 'bairro', 'cidade', 'uf'].forEach(id => document.getElementById(id).value = "");
}