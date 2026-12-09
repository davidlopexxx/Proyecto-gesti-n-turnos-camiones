"""Pruebas del circuito de salida: el precinto y el descuento de stock."""

SALIDA = {
    "numero_precinto": "PREC-TEST-001",
    "deposito_id": 3,
    "patente": "YY888YY",
    "chofer_dni": "27999888",
    "chofer_nombre": "Marcos Prueba",
    "items": [{"producto_id": 6, "cantidad": 5, "unidad": "cajas"}],
}


def preparar_salida(client, login) -> int:
    """Expedición tiene 50 cajas de caramelos y arma un remito de salida por 5."""
    carga = client.post(
        "/stock/movimientos",
        json={
            "producto_id": 6,
            "deposito_id": 3,
            "tipo": "entrada",
            "cantidad": 50,
            "motivo": "Stock inicial de prueba",
        },
        headers=login("analista@fabrica.com"),
    )
    assert carga.status_code == 201
    respuesta = client.post(
        "/remitos/salida", json=SALIDA, headers=login("expedicion@fabrica.com")
    )
    assert respuesta.status_code == 201
    return respuesta.json()["id"]


def egresar(client, login, remito_id, precinto):
    """La Guardia lee el precinto del camión e intenta dejarlo salir."""
    return client.post(
        f"/remitos/{remito_id}/egreso",
        json={"numero_precinto": precinto},
        headers=login("guardia@fabrica.com"),
    )


def test_precinto_distinto_bloquea_la_salida(client, login):
    remito_id = preparar_salida(client, login)
    respuesta = egresar(client, login, remito_id, "PREC-OTRO-999")
    assert respuesta.status_code == 409
    remito = client.get(
        f"/remitos/{remito_id}", headers=login("guardia@fabrica.com")
    ).json()
    assert remito["estado_general"] == "preparado"


def test_salida_con_precinto_correcto_descuenta_stock(client, login):
    remito_id = preparar_salida(client, login)
    respuesta = egresar(client, login, remito_id, SALIDA["numero_precinto"])
    assert respuesta.status_code == 200
    assert respuesta.json()["estado_general"] == "egresado"

    stock = client.get("/stock", headers=login("analista@fabrica.com")).json()
    caramelos = [fila for fila in stock if fila["producto_id"] == 6 and fila["deposito_id"] == 3]
    assert caramelos[0]["cantidad"] == 45