// Funções de formatação e interpretação em português do Brasil.

export function casasDecimais(unidade) {
  // Câmbio costuma ser exibido com 4 casas; demais indicadores com 2.
  return unidade && unidade.includes('US$') ? 4 : 2
}

export function formatarNumero(valor, casas = 2) {
  if (valor === null || valor === undefined || valor === '') return '—'
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(Number(valor))
}

export function formatarInteiro(valor) {
  if (valor === null || valor === undefined) return '—'
  return new Intl.NumberFormat('pt-BR').format(Number(valor))
}

export function formatarData(iso) {
  if (!iso) return '—'
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

export function formatarMesAno(iso) {
  if (!iso) return ''
  const [ano, mes] = iso.split('-')
  return `${mes}/${ano.slice(2)}`
}

export function formatarAno(iso) {
  if (!iso) return ''
  return iso.split('-')[0]
}

// "mar/2012 – mai/2026"
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export function formatarMesExtenso(iso) {
  if (!iso) return ''
  const [ano, mes] = iso.split('-')
  return `${MESES[Number(mes) - 1]}/${ano}`
}
export function formatarIntervalo(inicioIso, fimIso) {
  if (!inicioIso || !fimIso) return '—'
  return `${formatarMesExtenso(inicioIso)} – ${formatarMesExtenso(fimIso)}`
}

// Formata o rótulo do eixo X conforme o tamanho do intervalo exibido.
export function rotuloEixo(iso, muitosPontos) {
  return muitosPontos ? formatarAno(iso) : formatarMesAno(iso)
}

// ------------------------------------------------------------------
// Interpretação da variação (alta nem sempre é "boa" na macroeconomia).
// Para inflação e desemprego, uma ALTA é desfavorável; para atividade
// econômica, uma alta é favorável; para juros e câmbio o sentido é
// ambíguo, então tratamos como NEUTRO (sem cor de juízo de valor).
// ------------------------------------------------------------------
const ALTA_DESFAVORAVEL = ['ipca', 'ipca-12m', 'igpm', 'desemprego']
const ALTA_FAVORAVEL = ['ibc-br']

export function classificarVariacao(codigo, direcao) {
  // direcao: 'alta' | 'baixa' | null  →  retorna 'favoravel' | 'desfavoravel' | 'neutro'
  if (!direcao) return 'neutro'
  if (ALTA_DESFAVORAVEL.includes(codigo)) return direcao === 'alta' ? 'desfavoravel' : 'favoravel'
  if (ALTA_FAVORAVEL.includes(codigo)) return direcao === 'alta' ? 'favoravel' : 'desfavoravel'
  return 'neutro'
}

// Categoria visual do indicador (define o ícone exibido).
export function categoriaIndicador(codigo) {
  if (['ipca', 'ipca-12m', 'igpm'].includes(codigo)) return 'inflacao'
  if (['selic', 'cdi'].includes(codigo)) return 'juros'
  if (codigo === 'cambio-usd') return 'cambio'
  if (codigo === 'ibc-br') return 'atividade'
  if (codigo === 'desemprego') return 'emprego'
  return 'geral'
}

// Estatísticas de uma série já filtrada por período (calculadas no cliente
// a partir de dados reais da API).
export function estatisticasDaSerie(serie) {
  if (!serie || serie.length === 0) return null
  const valores = serie.map((p) => p.valor)
  let idxMax = 0
  let idxMin = 0
  valores.forEach((v, i) => {
    if (v > valores[idxMax]) idxMax = i
    if (v < valores[idxMin]) idxMin = i
  })
  const ultimo = serie[serie.length - 1]
  const anterior = serie.length > 1 ? serie[serie.length - 2] : null
  const variacao = anterior ? ultimo.valor - anterior.valor : null
  const direcao = variacao === null ? null : variacao > 0 ? 'alta' : variacao < 0 ? 'baixa' : null
  return {
    ultimoValor: ultimo.valor,
    ultimaData: ultimo.data,
    maximo: valores[idxMax],
    maximoData: serie[idxMax].data,
    minimo: valores[idxMin],
    minimoData: serie[idxMin].data,
    inicio: serie[0].data,
    fim: ultimo.data,
    total: serie.length,
    variacao,
    direcao,
  }
}
