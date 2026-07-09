// "O que isso significa?" — camada interpretativa do indicador selecionado.
import { conhecimentoDe } from '../data/conhecimento'

export default function OQueSignifica({ indicador }) {
  if (!indicador) return null
  const c = conhecimentoDe(indicador.codigo)
  if (!c) return null

  return (
    <div className="painel significa">
      <div className="significa-cabecalho">
        <span className="eyebrow">O que isso significa?</span>
        <h3 className="significa-titulo">{indicador.nome}</h3>
      </div>

      <div className="significa-grid">
        <div className="bloco">
          <h4>O que é</h4>
          <p>{c.significado}</p>
        </div>
        <div className="bloco">
          <h4>Por que importa</h4>
          <p>{c.importa}</p>
        </div>
        <div className="bloco bloco-alta">
          <h4>▲ Se aumenta</h4>
          <p>{c.alta}</p>
        </div>
        <div className="bloco bloco-baixa">
          <h4>▼ Se diminui</h4>
          <p>{c.baixa}</p>
        </div>
        <div className="bloco">
          <h4>Impacto na vida real</h4>
          <p>{c.impacto}</p>
        </div>
        <div className="bloco bloco-atencao">
          <h4>Atenção na interpretação</h4>
          <p>{c.atencao}</p>
        </div>
      </div>
    </div>
  )
}
