// Cliente da API REST. O frontend consome SOMENTE a API (nunca o banco).
// Usa caminhos relativos: em produção o Nginx faz o proxy para o backend.

async function getJSON(caminho) {
  const resposta = await fetch(caminho)
  if (!resposta.ok) {
    throw new Error(`Falha na requisição (${resposta.status})`)
  }
  return resposta.json()
}

export const api = {
  saude: () => getJSON('/health'),

  listarIndicadores: () => getJSON('/api/indicadores'),

  resumo: (codigo) => getJSON(`/api/indicadores/${codigo}/resumo`),

  series: async (codigo, inicio, fim) => {
    const params = new URLSearchParams()
    if (inicio) params.set('inicio', inicio)
    if (fim) params.set('fim', fim)
    const qs = params.toString()
    const dados = await getJSON(`/api/indicadores/${codigo}/series${qs ? `?${qs}` : ''}`)
    // A API envia `valor` como string (Decimal). O gráfico precisa de números.
    return {
      ...dados,
      serie: (dados.serie ?? []).map((p) => ({ data: p.data, valor: Number(p.valor) })),
    }
  },

  executarEtl: async (codigo) => {
    const url = `/api/etl/executar${codigo ? `?codigo=${codigo}` : ''}`
    const resposta = await fetch(url, { method: 'POST' })
    if (!resposta.ok) throw new Error(`Falha ao executar ETL (${resposta.status})`)
    return resposta.json()
  },
}
