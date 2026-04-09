from datetime import datetime
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncDatabase

from app import main
from app.schemas import (
    CategoriaCreate,
    CategoriaUpdate,
    PresupuestoCreate,
    PresupuestoUpdate,
)

router = APIRouter()


def get_db() -> AsyncDatabase:
    return main.get_db()


async def _convert_object_id(document: dict) -> dict:
    document["_id"] = str(document["_id"])
    return document


@router.get("/categorias")
async def obtener_categorias(
    usuario_id: str = Query(...),
    db: AsyncDatabase = Depends(get_db)
):
    filtros = {"usuario_id": usuario_id}
    categorias = await db["categorias"].find(filtros).sort("nombre", 1).to_list(None)
    categorias = [await _convert_object_id(cat) for cat in categorias]
    return {"success": True, "data": categorias}


@router.post("/categorias")
async def crear_categoria(
    categoria: CategoriaCreate,
    db: AsyncDatabase = Depends(get_db)
):
    existe = await db["categorias"].count_documents({
        "usuario_id": categoria.usuario_id,
        "nombre": categoria.nombre
    })
    if existe:
        raise HTTPException(status_code=400, detail="La categoría ya existe")

    doc = {
        "nombre": categoria.nombre,
        "icono": categoria.icono,
        "usuario_id": categoria.usuario_id,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    resultado = await db["categorias"].insert_one(doc)
    doc["_id"] = str(resultado.inserted_id)
    return {"success": True, "data": doc, "message": "Categoría creada exitosamente"}


@router.put("/categorias/{categoria_id}")
async def actualizar_categoria(
    categoria_id: str,
    categoria: CategoriaUpdate,
    db: AsyncDatabase = Depends(get_db)
):
    update_data = categoria.dict(exclude_unset=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No se proporcionaron datos para actualizar")

    update_data["updated_at"] = datetime.utcnow()
    resultado = await db["categorias"].update_one(
        {"_id": ObjectId(categoria_id)},
        {"$set": update_data}
    )

    if resultado.matched_count == 0:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")

    categoria_actualizada = await db["categorias"].find_one({"_id": ObjectId(categoria_id)})
    categoria_actualizada["_id"] = str(categoria_actualizada["_id"])
    return {"success": True, "data": categoria_actualizada, "message": "Categoría actualizada exitosamente"}


@router.get("/presupuestos")
async def obtener_presupuestos(
    usuario_id: str = Query(...),
    db: AsyncDatabase = Depends(get_db)
):
    presupuestos = await db["presupuestos"].find({"usuario_id": usuario_id}).to_list(None)
    categorias = await db["categorias"].find({"usuario_id": usuario_id}).to_list(None)
    categoria_map = {str(cat["_id"]): cat["nombre"] for cat in categorias}

    for pres in presupuestos:
        pres["_id"] = str(pres["_id"])
        pres["categoria_nombre"] = categoria_map.get(pres["categoria_id"], "Categoría eliminada")

    return {"success": True, "data": presupuestos}


@router.post("/presupuestos")
async def crear_presupuesto(
    presupuesto: PresupuestoCreate,
    db: AsyncDatabase = Depends(get_db)
):
    if presupuesto.monto <= 0:
        raise HTTPException(status_code=400, detail="El monto del presupuesto debe ser mayor que cero")

    categoria = await db["categorias"].find_one({
        "_id": ObjectId(presupuesto.categoria_id),
        "usuario_id": presupuesto.usuario_id
    })
    if not categoria:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")

    existente = await db["presupuestos"].find_one({
        "usuario_id": presupuesto.usuario_id,
        "categoria_id": presupuesto.categoria_id
    })
    if existente:
        raise HTTPException(status_code=400, detail="El presupuesto ya existe. Usa PUT para actualizarlo")

    doc = {
        "usuario_id": presupuesto.usuario_id,
        "categoria_id": presupuesto.categoria_id,
        "monto": presupuesto.monto,
        "periodo": presupuesto.periodo,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    resultado = await db["presupuestos"].insert_one(doc)
    doc["_id"] = str(resultado.inserted_id)

    return {
        "success": True,
        "data": doc,
        "message": "Presupuesto creado exitosamente"
    }


@router.put("/presupuestos")
async def actualizar_presupuesto(
    presupuesto: PresupuestoUpdate,
    db: AsyncDatabase = Depends(get_db)
):
    if presupuesto.monto <= 0:
        raise HTTPException(status_code=400, detail="El monto del presupuesto debe ser mayor que cero")

    categoria = await db["categorias"].find_one({
        "_id": ObjectId(presupuesto.categoria_id),
        "usuario_id": presupuesto.usuario_id
    })
    if not categoria:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")

    resultado = await db["presupuestos"].update_one(
        {
            "usuario_id": presupuesto.usuario_id,
            "categoria_id": presupuesto.categoria_id
        },
        {
            "$set": {
                "monto": presupuesto.monto,
                "periodo": presupuesto.periodo,
                "updated_at": datetime.utcnow()
            }
        }
    )
    if resultado.matched_count == 0:
        raise HTTPException(status_code=404, detail="Presupuesto no encontrado")

    actualizado = await db["presupuestos"].find_one({
        "usuario_id": presupuesto.usuario_id,
        "categoria_id": presupuesto.categoria_id
    })
    actualizado["_id"] = str(actualizado["_id"])
    return {
        "success": True,
        "data": actualizado,
        "message": "Presupuesto actualizado exitosamente"
    }


@router.get("/presupuestos/alertas")
async def obtener_alertas(
    usuario_id: str = Query(...),
    db: AsyncDatabase = Depends(get_db)
):
    presupuestos = await db["presupuestos"].find({"usuario_id": usuario_id}).to_list(None)
    categorias = await db["categorias"].find({"usuario_id": usuario_id}).to_list(None)
    categoria_map = {str(cat["_id"]): cat["nombre"] for cat in categorias}

    alertas = []
    for pres in presupuestos:
        gasto_agg = await db["transacciones"].aggregate([
            {"$match": {
                "usuario_id": usuario_id,
                "categoria_id": pres["categoria_id"],
                "tipo": "gasto"
            }},
            {"$group": {"_id": None, "total": {"$sum": "$monto"}}}
        ]).to_list(1)

        gasto_actual = float(gasto_agg[0]["total"]) if gasto_agg else 0.0
        porcentaje = round((gasto_actual / pres["monto"]) * 100, 2) if pres["monto"] > 0 else 0.0
        estado = "OK"
        mensaje = "Presupuesto dentro de límite"

        if gasto_actual >= pres["monto"]:
            estado = "Excedido"
            mensaje = "Has superado el presupuesto"
        elif porcentaje >= 80:
            estado = "Advertencia"
            mensaje = "Te estás acercando al límite"

        alertas.append({
            "categoria_id": pres["categoria_id"],
            "categoria_nombre": categoria_map.get(pres["categoria_id"], "Categoría eliminada"),
            "monto_presupuesto": pres["monto"],
            "gasto_actual": gasto_actual,
            "porcentaje_usado": porcentaje,
            "estado": estado,
            "mensaje": mensaje
        })

    return {"success": True, "data": alertas}
