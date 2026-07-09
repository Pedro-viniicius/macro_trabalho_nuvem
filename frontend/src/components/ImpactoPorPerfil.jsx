// "Impacto por perfil" — leitura prática do indicador para cada tipo de usuário.
import { useState } from 'react'
import { conhecimentoDe, PERFIS } from '../data/conhecimento'

export default function ImpactoPorPerfil({ indicador }) {
  const [perfil, setPerfil] = useState('empresario')
  if (!indicador) return null
  const c = conhecimentoDe(indicador.codigo)
  if (!c) return null

  return (
    <div className="painel">
      <div className="secao-cabecalho secao-cabecalho-compacto">
        <span className="eyebrow">Impacto por perfil</span>
        <h3 className="significa-titulo">Como {indicador.nome.split('—')[0].trim()} pode afetar você</h3>
        <p className="secao-desc">Escolha um perfil para ver uma leitura prática do indicador selecionado.</p>
      </div>

      <div className="perfil-abas" role="tablist" aria-label="Perfis de usuário">
        {PERFIS.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={perfil === p.id}
            className={`perfil-aba ${perfil === p.id ? 'perfil-aba-ativa' : ''}`}
            onClick={() => setPerfil(p.id)}
          >
            {p.rotulo}
          </button>
        ))}
      </div>

      <div className="perfil-conteudo" role="tabpanel">
        <p>{c.perfis[perfil]}</p>
      </div>
    </div>
  )
}
