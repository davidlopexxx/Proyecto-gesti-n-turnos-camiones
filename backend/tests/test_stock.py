"""Pruebas de stock y reportes: nada de stock negativo y cada área toca lo suyo."""


def mover(client, login, email, **datos):
    """Anota un movimiento de stock a nombre del usuario indicado."""
    return client.post("/stock/movimientos", json=datos, headers=login(email))


def test_no_se_puede_sacar_mas_stock_del_que_hay(client, login):
    mover(
        client, login, "analista@fabrica.com",
        producto_id=3, deposito_id=1, tipo="entrada", cantidad=100,
        motivo="Stock inicial de prueba",
    )
    respuesta = mover(
        client, login, "analista@fabrica.com",
        producto_id=3, deposito_id=1, tipo="salida", cantidad=9999,
        motivo="Prueba de stock insuficiente",
    )
    assert respuesta.status_code == 409
    assert "Stock insuficiente" in respuesta.json()["detail"]


def test_cada_deposito_toca_solo_lo_suyo(client, login):
    respuesta = mover(
        client, login, "insumos@fabrica.com",
        producto_id=6, deposito_id=3, tipo="entrada", cantidad=1,
        motivo="Prueba de otra area",
    )
    assert respuesta.status_code == 403


def test_ajuste_en_el_propio_deposito_queda_a_nombre_de_quien_lo_hizo(client, login):
    respuesta = mover(
        client, login, "insumos@fabrica.com",
        producto_id=3, deposito_id=1, tipo="entrada", cantidad=2,
        motivo="Conteo de prueba",
    )
    assert respuesta.status_code == 201
    yo = client.get("/auth/me", headers=login("insumos@fabrica.com")).json()
    assert respuesta.json()["usuario_id"] == yo["id"]


def test_reportes_solo_para_el_analista(client, login):
    sin_permiso = client.get("/reportes/resumen", headers=login("insumos@fabrica.com"))
    assert sin_permiso.status_code == 403
    con_permiso = client.get("/reportes/resumen", headers=login("analista@fabrica.com"))
    assert con_permiso.status_code == 200