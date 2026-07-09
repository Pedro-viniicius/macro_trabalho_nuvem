// Resumo Executivo: painel lateral com o indicador selecionado, último valor,
// contexto e "leitura rápida" (estatísticas do período, calculadas de dados reais).
import { conhecimentoDe } from '../data/conhecimento'
import {
  casasDecimais,
  categoriaIndicador,
  classificarVariacao,
  formatarData,
  formatarInteiro,
  formatarIntervalo,
  formatarNumero,
} from '../utils/format'
import Icone from './Icone'

function LinhaStat({ rotulo, valor, detalhe }) {
  return (
    <div className="stat-linha">
      <span className="stat-rotulo">{rotulo}</span>
      <span className="stat-valor">
        {valor}
        {detalhe && <span className="stat-detalhe">{detalhe}</span>}
      </span>
    </div>
  )
}

export default function ResumoExecutivo({ indicador, stats }) {
  if (!indicador) return null
  const unidade = indicador.unidade
  const casas = casasDecimais(unidade)
  const categoria = categoriaIndicador(indicador.codigo)
  const direcao = stats?.direcao ?? null
  const sentido = classificarVariacao(indicador.codigo, direcao)
  const c = conhecimentoDe(indicador.codigo)

  return (
    <aside className="resumo-exec" aria-label="Resumo executivo do indicador selecionado">
      <span className="eyebrow">Resumo executivo</span>

      <div className="resumo-cabecalho">
        <span className={`card-icone cat-${categoria}`}>
          <Icone categoria={categoria} className="card-icone-svg" />
        </span>
        <h3 className="resumo-nome">{indicador.nome}</h3>
      </div>

      {stats ? (
        <>
          <div className="resumo-valor-bloco">
            <span className="resumo-valor">{formatarNumero(stats.ultimoValor, casas)}</span>
            <span className="resumo-unidade">{unidade}</span>
            {direcao && (
              <span className={`chip chip-${sentido}`}>
                <span aria-hidden="true">{direcao === 'alta' ? '▲' : '▼'}</span>{' '}
                {formatarNumero(Math.abs(stats.variacao), casas)}
              </span>
            )}
          </div>
          <p className="resumo-atualizado">
            Atualizado em {formatarData(stats.ultimaData)} · Fonte: {indicador.fonte}
          </p>

          {indicador.descricao && <p className="resumo-desc">{indicador.descricao}</p>}

          <div className="resumo-divisor" />
          <span className="resumo-subtitulo">Leitura rápida do período</span>
          <div className="stats">
            <LinhaStat rotulo="Último valor" valor={`${formatarNumero(stats.ultimoValor, casas)} ${unidade}`} />
            <LinhaStat
              rotulo="Maior valor"
              valor={`${formatarNumero(stats.maximo, casas)} ${unidade}`}
              detalhe={formatarData(stats.maximoData)}
            />
            <LinhaStat
              rotulo="Menor valor"
              valor={`${formatarNumero(stats.minimo, casas)} ${unidade}`}
              detalhe={formatarData(stats.minimoData)}
            />
            <LinhaStat rotulo="Período coberto" valor={formatarIntervalo(stats.inicio, stats.fim)} />
            <LinhaStat rotulo="Observações" valor={formatarInteiro(stats.total)} />
          </div>

          {c && (
            <div className="resumo-detalhes">
              <details>
                <summary>Como ler este número</summary>
                <p>{c.significado}</p>
              </details>
              <details>
                <summary>Atenção na interpretação</summary>
                <p>{c.atencao}</p>
              </details>
              <details>
                <summary>Impacto prático</summary>
                <p>{c.impacto}</p>
              </details>
            </div>
          )}
        </>
      ) : (
        <p className="resumo-vazio">
          Selecione um indicador com dados carregados para ver o resumo executivo.
        </p>
      )}
    </aside>
  )
}
