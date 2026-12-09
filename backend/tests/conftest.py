"""Preparativos compartidos por todas las pruebas: base de mentira, cliente y login."""
import pytest
from app.core.config import settings
from app.core.db import get_session
from app.main import app
from app.seed import seed_base
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

CLAVE = "Prueba1234!"

# Cifrado liviano solo para las pruebas: con el valor normal cada login tardaría casi un segundo.
settings.bcrypt_rounds = 4


@pytest.fixture()
def engine():
    """Una base de datos vacía, en memoria, con los datos mínimos. Se borra al terminar."""
    motor = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(motor)
    with Session(motor) as session:
        seed_base(session, password=CLAVE)
        session.commit()
    yield motor
    motor.dispose()


@pytest.fixture()
def client(engine):
    """Un navegador falso que habla con la API usando la base de mentira."""

    def sesion_de_prueba():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = sesion_de_prueba
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture()
def login(client):
    """Devuelve una función que entra con un usuario y entrega su ticket de acceso."""

    def entrar(email: str) -> dict:
        respuesta = client.post("/auth/login", data={"username": email, "password": CLAVE})
        assert respuesta.status_code == 200
        return {"Authorization": f"Bearer {respuesta.json()['access_token']}"}

    return entrar