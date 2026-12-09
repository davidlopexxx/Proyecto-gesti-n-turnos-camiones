"""Pruebas del circuito de entrada de un camión: de la portería al stock."""

ENTRADA = {
    "numero_remito": "R-TEST-001",
    "patente": "ZZ999ZZ",
    "chofer_dni": "30111222",
    "chofer_nombre": "Carlos Prueba",
    "items": [
        {"producto_id": 3, "cantidad": 100, "unidad": "bolsas", "numero_lote": "CAC-TEST-001"}
    ],
}


def registrar_entrada(client, login) -> int:
    """La Guardia registra el camión de cacao y devolvemos el número de remito."""
    respuesta = client.post("/remitos/entrada", json=ENTRADA, headers=login("guardia@fabrica.com"))
    assert respuesta.status_code == 201
    return respuesta.json()["id"]


def test_sin_aprobacion_de_calidad_no_puede_ingresar(client, login):
    remito_id = registrar_entrada(client, login)
    respuesta = client.post(
        f"/remitos/{remito_id}/autorizar-ingreso", headers=login("guardia@fabrica.com")
    )
    assert respuesta.status_code == 409


def test_circuito_de_entrada_completo_suma_stock(client, login):
    remito_id = registrar_entrada(client, login)
    pasos = [
        ("validacion", "calidad@fabrica.com", {"estado": "aprobado"}),
        ("asignar-deposito", "insumos@fabrica.com", {"deposito_id": 1}),
        ("autorizar-ingreso", "guardia@fabrica.com", None),
        ("confirmar-descarga", "insumos@fabrica.com", None),
    ]
    for accion, email, cuerpo in pasos:
        respuesta = client.post(
            f"/remitos/{remito_id}/{accion}", json=cuerpo, headers=login(email)
        )
        assert respuesta.status_code == 200
    assert respuesta.json()["estado_general"] == "descargado"

    stock = client.get("/stock", headers=login("analista@fabrica.com")).json()
    cacao = [fila for fila in stock if fila["producto_id"] == 3 and fila["deposito_id"] == 1]
    assert cacao[0]["cantidad"] == 100


def test_remito_rechazado_por_calidad_no_puede_ingresar(client, login):
    remito_id = registrar_entrada(client, login)
    rechazo = client.post(
        f"/remitos/{remito_id}/validacion",
        json={"estado": "rechazado", "motivo_rechazo": "Certificado de análisis vencido"},
        headers=login("calidad@fabrica.com"),
    )
    assert rechazo.status_code == 200
    assert rechazo.json()["estado_general"] == "rechazado"

    intento = client.post(
        f"/remitos/{remito_id}/autorizar-ingreso", headers=login("guardia@fabrica.com")
    )
    assert intento.status_code == 409