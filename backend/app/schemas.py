"""Schemas Pydantic — formato das respostas JSON da API (documentados no Swagger).

Observação sobre nomes: os modelos ORM usam nomes em inglês (code, name, ...),
mas a API responde em português (codigo, nome, ...). Por isso usamos
`validation_alias` = nome do atributo do ORM (entrada), enquanto o nome do campo
Pydantic (saída no JSON) fica em português.
"""

import datetime as dt
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class IndicadorOut(BaseModel):
    """Metadados de um indicador macroeconômico."""

    model_config = ConfigDict(from_attributes=True)

    codigo: str = Field(validation_alias="code", description="Identificador do indicador (slug)")
    codigo_sgs: int = Field(
        validation_alias="sgs_code", description="Código da série no SGS do BCB"
    )
    nome: str = Field(validation_alias="name", description="Nome do indicador")
    descricao: str = Field(validation_alias="description", description="Descrição detalhada")
    fonte: str = Field(validation_alias="source", description="Fonte oficial dos dados")
    fonte_url: str = Field(validation_alias="source_url", description="URL pública da série")
    unidade: str = Field(validation_alias="unit", description="Unidade de medida")
    frequencia: str = Field(
        validation_alias="frequency", description="Periodicidade da série"
    )


class PontoSerie(BaseModel):
    """Um ponto (data + valor) da série temporal."""

    data: dt.date = Field(description="Data de referência da observação")
    valor: Decimal = Field(description="Valor observado do indicador")


class SerieOut(BaseModel):
    """Série histórica de um indicador."""

    codigo: str = Field(description="Identificador do indicador")
    nome: str = Field(description="Nome do indicador")
    unidade: str = Field(description="Unidade de medida")
    frequencia: str = Field(description="Periodicidade da série")
    total_pontos: int = Field(description="Quantidade de observações retornadas")
    inicio: dt.date | None = Field(default=None, description="Data da primeira observação")
    fim: dt.date | None = Field(default=None, description="Data da última observação")
    serie: list[PontoSerie] = Field(description="Lista de observações ordenadas por data")


class ResumoOut(BaseModel):
    """Resumo estatístico e último valor de um indicador."""

    codigo: str = Field(description="Identificador do indicador")
    nome: str = Field(description="Nome do indicador")
    unidade: str = Field(description="Unidade de medida")
    frequencia: str = Field(description="Periodicidade da série")
    ultimo_valor: Decimal | None = Field(default=None, description="Valor mais recente")
    ultima_data: dt.date | None = Field(default=None, description="Data do valor mais recente")
    valor_anterior: Decimal | None = Field(
        default=None, description="Valor da observação imediatamente anterior"
    )
    variacao_absoluta: Decimal | None = Field(
        default=None, description="Diferença entre o último valor e o anterior"
    )
    variacao_percentual: float | None = Field(
        default=None, description="Variação percentual entre o último valor e o anterior"
    )
    minimo: Decimal | None = Field(default=None, description="Menor valor da série")
    maximo: Decimal | None = Field(default=None, description="Maior valor da série")
    media: float | None = Field(default=None, description="Média aritmética da série")
    total_pontos: int = Field(default=0, description="Total de observações armazenadas")


class ExecucaoEtlOut(BaseModel):
    """Resultado de uma execução do pipeline de ETL."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Identificador da execução")
    status: str = Field(description="Situação: sucesso, parcial ou erro")
    iniciado_em: dt.datetime = Field(
        validation_alias="started_at", description="Início da execução"
    )
    finalizado_em: dt.datetime | None = Field(
        default=None, validation_alias="finished_at", description="Fim da execução"
    )
    mensagem: str = Field(validation_alias="message", description="Mensagem/resumo da execução")
    registros_processados: int = Field(
        validation_alias="records_processed",
        description="Total de observações gravadas/atualizadas",
    )


class HealthOut(BaseModel):
    """Resposta do endpoint de verificação de saúde."""

    status: str = Field(description="Situação geral da API")
    banco: str = Field(description="Situação da conexão com o banco de dados")
    versao: str = Field(description="Versão da aplicação")
