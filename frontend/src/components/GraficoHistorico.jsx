// Gráfico de área da evolução histórica de um indicador (série única).
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { casasDecimais, formatarData, formatarNumero, rotuloEixo } from '../utils/format'

function TooltipCustom({ active, payload, unidade }) {
  if (!active || !payload || !payload.length) return null
  const ponto = payload[0].payload
  return (
    <div className="tooltip" role="status">
      <div className="tooltip-data">{formatarData(ponto.data)}</div>
      <div className="tooltip-valor">
        <span className="tooltip-swatch" aria-hidden="true" />
        {formatarNumero(ponto.valor, casasDecimais(unidade))}
        <span className="tooltip-unidade">{unidade}</span>
      </div>
    </div>
  )
}

export default function GraficoHistorico({ serie, unidade }) {
  const muitosPontos = serie.length > 420

  return (
    <div className="grafico-area">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={serie} margin={{ top: 12, right: 16, bottom: 4, left: 6 }}>
          <defs>
            <linearGradient id="grad-azul" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b3d91" stopOpacity={0.24} />
              <stop offset="95%" stopColor="#0b3d91" stopOpacity={0.015} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#eef2f7" vertical={false} />
          <XAxis
            dataKey="data"
            tickFormatter={(v) => rotuloEixo(v, muitosPontos)}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#e2e8f0' }}
            minTickGap={48}
            padding={{ left: 6, right: 6 }}
          />
          <YAxis
            tickFormatter={(v) =>
              new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(v)
            }
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={58}
          />
          <Tooltip
            content={<TooltipCustom unidade={unidade} />}
            cursor={{ stroke: '#0b3d91', strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          <Area
            type="monotone"
            dataKey="valor"
            stroke="#0b3d91"
            strokeWidth={2.25}
            fill="url(#grad-azul)"
            dot={false}
            activeDot={{ r: 4.5, fill: '#0b3d91', stroke: '#fff', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
