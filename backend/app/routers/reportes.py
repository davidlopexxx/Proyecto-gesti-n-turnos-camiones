from datetime import datetime

from fastapi import APIRouter, Depends

from app.deps import SessionDep, require_roles
from app.enums import Rol
from app.services import reportes as svc

router = APIRouter(
    prefix="/reportes",
    tags=["Reportes"],
    dependencies=[Depends(require_roles(Rol.analista_insumos))],
)


@router.get("/resumen")
def resumen(
    session: SessionDep, desde: datetime | None = None, hasta: datetime | None = None
):
    """Indicadores del panel: camiones esperando, tiempos promedio y rechazos."""
    return svc.resumen(session, desde, hasta)


@router.get("/conciliacion")
def conciliacion(
    session: SessionDep, desde: datetime | None = None, hasta: datetime | None = None
):
    """Para Administración: lo recibido contra lo despachado, por producto."""
    return svc.conciliacion(session, desde, hasta)