const baseUrl = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

async function request(path = '', method = 'GET', dados) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${baseUrl}/tesouros${path}`, {
      method, signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      ...(dados ? { body: JSON.stringify(dados) } : {}),
    });
    if (response.status === 204) return;
    const body = await response.json();
    if (!response.ok) throw new Error(body.mensagem || 'A API não conseguiu concluir a operação.');
    return body;
  } catch (erro) {
    if (erro.name === 'AbortError' || erro instanceof TypeError) {
      throw new Error('Sem conexão com a API. Confira o servidor e o endereço no arquivo .env. Atualize a lista antes de repetir a operação.');
    }
    throw erro;
  } finally { clearTimeout(timer); }
}
export const listarTesouros = () => request();
export const criarTesouro = dados => request('', 'POST', dados);
export const editarTesouro = (id, dados) => request(`/${id}`, 'PUT', dados);
export const excluirTesouro = id => request(`/${id}`, 'DELETE');
