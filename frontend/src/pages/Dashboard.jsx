// Página principal: hero + cards + análise (gráfico e resumo executivo) + guias.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import CasosDeUso from '../components/CasosDeUso'
import ComoLer from '../components/ComoLer'
import Confiabilidade from '../components/Confiabilidade'
import EstadoVazio from '../components/EstadoVazio'
import Filtros from '../components/Filtros'
import GraficoHistorico from '../components/GraficoHistorico'
import Hero from '../components/Hero'
import ImpactoPorPerfil from '../components/ImpactoPorPerfil'
import IndicadorCard from '../components/IndicadorCard'
import LeituraExecutiva from '../components/LeituraExecutiva'
import { CardsEsqueleto, CarregandoGrafico } from '../components/Loading'
import Metodologia from '../components/Metodologia'
import OQueSignifica from '../components/OQueSignifica'
import ResumoExecutivo from '../components/ResumoExecutivo'
import { estatisticasDaSerie } from '../utils/format'

function inicioPorPeriodo(periodo) {
  if (periodo === 'MAX') return undefined
  const anos = { '1A': 1, '5A': 5, '10A': 10 }[periodo] ?? 10
  const d = new Date()
  d.setFullYear(d.getFullYear() - anos)
  return d.toISOString().slice(0, 10)
}

export default function Dashboard() {
  const [indicadores, setIndicadores] = useState([])
  const [resumos, setResumos] = useState({})
  const [selecionado, setSelecionado] = useState(null)
  const [periodo, setPeriodo] = useState('10A')
  const [serie, setSerie] = useState([])
  const [carregandoInicial, setCarregandoInicial] = useState(true)
  const [carregandoSerie, setCarregandoSerie] = useState(false)
  const [erro, setErro] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [etlRodando, setEtlRodando] = useState(false)

  // Carrega os resumos de forma PROGRESSIVA: cada card preenche assim que o seu
  // resumo responde. Assim, séries lentas (Selic/câmbio no cold start) não
  // bloqueiam os demais cards.
  const carregarResumos = useCallback(async (lista, estaAtivo = () => true) => {
    await Promise.all(
      lista.map(async (ind) => {
        try {
          const r = await api.resumo(ind.codigo)
          if (estaAtivo()) setResumos((prev) => ({ ...prev, [ind.codigo]: r }))
        } catch {
          if (estaAtivo()) setResumos((prev) => ({ ...prev, [ind.codigo]: null }))
        }
      }),
    )
  }, [])

  // Carga inicial: primeiro o catálogo (rápido) para já mostrar os cards;
  // os resumos entram depois, sem travar a interface.
  useEffect(() => {
    let ativo = true
    ;(async () => {
      try {
        const lista = await api.listarIndicadores()
        if (!ativo) return
        setIndicadores(lista)
        setSelecionado((atual) => atual ?? lista[0]?.codigo ?? null)
        setCarregandoInicial(false)
        // não usamos await: os resumos preenchem os cards de forma assíncrona
        carregarResumos(lista, () => ativo)
      } catch {
        if (ativo) {
          setErro('Não foi possível carregar os indicadores agora. Tente novamente em alguns instantes.')
          setCarregandoInicial(false)
        }
      }
    })()
    return () => {
      ativo = false
    }
  }, [carregarResumos])

  // Recarrega a série sempre que muda o indicador ou o período.
  useEffect(() => {
    if (!selecionado) return
    let ativo = true
    setCarregandoSerie(true)
    ;(async () => {
      try {
        const resp = await api.series(selecionado, inicioPorPeriodo(periodo))
        if (ativo) setSerie(resp.serie ?? [])
      } catch {
        if (ativo) setSerie([])
      } finally {
        if (ativo) setCarregandoSerie(false)
      }
    })()
    return () => {
      ativo = false
    }
  }, [selecionado, periodo])

  const indicadorAtual = useMemo(
    () => indicadores.find((i) => i.codigo === selecionado) ?? null,
    [indicadores, selecionado],
  )

  const stats = useMemo(() => estatisticasDaSerie(serie), [serie])

  async function executarEtl() {
    setEtlRodando(true)
    setAviso(null)
    try {
      const run = await api.executarEtl()
      setAviso(
        `ETL concluído (status: ${run.status}) — ${run.registros_processados} registros processados.`,
      )
      await carregarResumos(indicadores)
      if (selecionado) {
        const resp = await api.series(selecionado, inicioPorPeriodo(periodo))
        setSerie(resp.serie ?? [])
      }
    } catch {
      setAviso('Falha ao executar o ETL. Verifique se o backend está acessível.')
    } finally {
      setEtlRodando(false)
    }
  }

  const semDados = !carregandoSerie && serie.length === 0

  return (
    <>
      <Hero indicador={indicadorAtual} stats={stats} />

      <main className="container">
        {aviso && <div className="aviso">{aviso}</div>}
        {erro && <div className="aviso aviso-erro">{erro}</div>}

        {/* -------------------------------------------------- Indicadores */}
        <section className="secao" id="indicadores">
          <div className="secao-cabecalho">
            <span className="eyebrow">Panorama</span>
            <h2 className="secao-titulo-txt">Indicadores em destaque</h2>
            <p className="secao-desc">
              Últimos valores das principais séries macroeconômicas. Clique em um card para
              analisá-lo em detalhe.
            </p>
          </div>

          {carregandoInicial ? (
            <CardsEsqueleto />
          ) : (
            <div className="cards-grid">
              {indicadores.map((ind) => (
                <IndicadorCard
                  key={ind.codigo}
                  indicador={ind}
                  resumo={resumos[ind.codigo]}
                  ativo={ind.codigo === selecionado}
                  onSelecionar={setSelecionado}
                />
              ))}
            </div>
          )}
        </section>

        {/* ----------------------------------------------------- Análise */}
        <section className="secao" id="analise">
          <div className="secao-cabecalho">
            <span className="eyebrow">Análise</span>
            <h2 className="secao-titulo-txt">Evolução histórica</h2>
            <p className="secao-desc">
              Use os cards para alternar entre indicadores e ajuste o período para acompanhar a
              trajetória ao longo dos anos.
            </p>
          </div>

          <div className="analise">
            <div className="painel painel-grafico">
              <Filtros
                indicadores={indicadores}
                selecionado={selecionado}
                onSelecionar={setSelecionado}
                periodo={periodo}
                onPeriodo={setPeriodo}
              />

              {indicadorAtual && (
                <div className="grafico-cabecalho">
                  <div>
                    <h3 className="grafico-titulo">{indicadorAtual.nome}</h3>
                    <p className="grafico-sub">
                      Série {indicadorAtual.frequencia} · Fonte: Banco Central — SGS{' '}
                      {indicadorAtual.codigo_sgs}
                    </p>
                  </div>
                  <span className="grafico-meta">{indicadorAtual.unidade}</span>
                </div>
              )}

              {carregandoSerie ? (
                <CarregandoGrafico />
              ) : semDados ? (
                <EstadoVazio
                  titulo="Nenhum dado carregado ainda"
                  mensagem="Não há dados deste indicador no banco. Execute o pipeline de ETL para coletar as séries do Banco Central — isso pode levar até cerca de um minuto."
                  acaoLabel="Executar ETL agora"
                  onAcao={executarEtl}
                  carregando={etlRodando}
                />
              ) : (
                <GraficoHistorico serie={serie} unidade={indicadorAtual?.unidade ?? ''} />
              )}
            </div>

            <ResumoExecutivo indicador={indicadorAtual} stats={stats} />
          </div>

          {indicadorAtual && !carregandoSerie && !semDados && (
            <div className="analise-extra">
              <OQueSignifica indicador={indicadorAtual} />
              <LeituraExecutiva indicador={indicadorAtual} stats={stats} serie={serie} />
            </div>
          )}
        </section>

        {/* --------------------------------------------- Impacto por perfil */}
        <section className="secao" id="impacto">
          <ImpactoPorPerfil indicador={indicadorAtual} />
        </section>

        {/* -------------------------------------------- Guias e confiança */}
        <ComoLer />
        <CasosDeUso />
        <Metodologia />
        <Confiabilidade />
      </main>
    </>
  )
}
