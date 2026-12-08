from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlmodel import select

from app.deps import CurrentUser, SessionDep, require_roles
from app.enums import Rol, TipoDeposito
from app.models import Deposito, MovimientoStock, Producto, Usuario
from app.schemas import MovimientoCreate, MovimientoPublic, Page, StockItem
from app.services import stock as svc

router = APIRouter(prefix="/stock", tags=["Stock"])

Operador = Annotated[
    Usuario,
    Depends(
        require_roles(Rol.deposito_insumos, Rol.deposito_expedicion, Rol.analista_insumos)
    ),
]


# ----------------------------------------------------------------- consulta
@router.get("", response_model=list[StockItem])
def consultar_stock(
    _: CurrentUser,
    session: SessionDep,
    producto_id: int | None = None,
    deposito_id: int | None = None,
):
    """Cuánta mercadería hay, por producto y por depósito (se calcula, no se guarda)."""
    return svc.listar_stock(session, producto_id, deposito_id)


@router.get("/movimientos", response_model=Page[MovimientoPublic])
def listar_movimientos(
    _: CurrentUser,
    session: SessionDep,
    producto_id: int | None = None,
    deposito_id: int | None = None,
    remito_id: int | None = None,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=200)] = 50,
):
    """El libro de movimientos: cada entrada y salida de mercadería, la más nueva primero."""
    filtros = []
    if producto_id:
        filtros.append(MovimientoStock.producto_id == producto_id)
    if deposito_id:
        filtros.append(MovimientoStock.deposito_id == deposito_id)
    if remito_id:
        filtros.append(MovimientoStock.remito_id == remito_id)
    total = session.exec(
        select(func.count()).select_from(MovimientoStock).where(*filtros)
    ).one()
    items = session.exec(
        select(MovimientoStock)
        .where(*filtros)
        .order_by(MovimientoStock.id.desc())
        .offset(skip)
        .limit(limit)
    ).all()
    return Page[MovimientoPublic](
        total=int(total), items=[MovimientoPublic.model_validate(m) for m in items]
    )


    # ------------------------------------------------------------------- ajustes
TIPO_DEPOSITO_POR_ROL = {
    Rol.deposito_insumos.value: TipoDeposito.insumos.value,
    Rol.deposito_expedicion.value: TipoDeposito.expedicion.value,
}


@router.post("/movimientos", response_model=MovimientoPublic, status_code=201)
def registrar_ajuste(data: MovimientoCreate, session: SessionDep, user: Operador):
    """Ajuste manual (merma, rotura, conteo). Cada depósito toca solo el suyo."""
    if session.get(Producto, data.producto_id) is None:
        raise HTTPException(404, f"Producto {data.producto_id} no encontrado")
    deposito = session.get(Deposito, data.deposito_id)
    if deposito is None:
        raise HTTPException(404, f"Depósito {data.deposito_id} no encontrado")
    tipo_permitido = TIPO_DEPOSITO_POR_ROL.get(user.rol)
    if tipo_permitido is not None and deposito.tipo != tipo_permitido:
        raise HTTPException(403, "No podés mover stock de un depósito de otra área")
    movimiento = svc.registrar_movimiento(
        session,
        producto_id=data.producto_id,
        deposito_id=data.deposito_id,
        tipo=data.tipo.value,
        cantidad=data.cantidad,
        usuario_id=user.id,
        motivo=data.motivo,
    )
    session.commit()
    session.refresh(movimiento)
    return movimiento