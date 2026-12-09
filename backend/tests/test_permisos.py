"""Pruebas de acceso: quién puede entrar y quién puede qué."""


def test_login_correcto_entrega_un_ticket(login):
    ticket = login("guardia@fabrica.com")
    assert ticket["Authorization"].startswith("Bearer ")


def test_login_con_clave_incorrecta_da_401(client):
    respuesta = client.post(
        "/auth/login",
        data={"username": "guardia@fabrica.com", "password": "clave-equivocada"},
    )
    assert respuesta.status_code == 401


def test_pedir_algo_sin_ticket_da_401(client):
    respuesta = client.get("/usuarios")
    assert respuesta.status_code == 401


def test_guardia_no_puede_ver_usuarios(client, login):
    respuesta = client.get("/usuarios", headers=login("guardia@fabrica.com"))
    assert respuesta.status_code == 403


def test_analista_si_puede_ver_usuarios(client, login):
    respuesta = client.get("/usuarios", headers=login("analista@fabrica.com"))
    assert respuesta.status_code == 200