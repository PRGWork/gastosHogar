from fastapi import APIRouter, HTTPException, Query, Depends
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
from app import main
from app.schemas import (
    TransaccionCreate, 
    Transaccion, 
    TransaccionUpdate,
    TransaccionPaginado,
    ResumenResponse
)

router = APIRouter()

def get_db() -> AsyncIOMotorDatabase:
    return main.db

@router.get("/", response_model=dict)
async def obtener_transacciones(
    usuario_id: str = Query(...),
    categoria_id: Optional[str] = Query(None),
    tipo: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Obtener todas las transacciones con paginación"""
    try:
        filtros = {"usuario_id": usuario_id}
        if categoria_id:
            filtros["categoria_id"] = categoria_id
        if tipo:
            filtros["tipo"] = tipo

        total = await db["transacciones"].count_documents(filtros)
        transacciones = await db["transacciones"].find(filtros)\
            .sort("fecha", -1)\
            .skip(skip)\
            .limit(limit)\
            .to_list(limit)

        # Convertir ObjectId a string
        for trans in transacciones:
            trans["_id"] = str(trans["_id"])

        return {
            "success": True,
            "data": transacciones,
            "pagination": {
                "total": total,
                "skip": skip,
                "limit": limit
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{transaccion_id}")
async def obtener_transaccion(
    transaccion_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Obtener una transacción por ID"""
    try:
        transaccion = await db["transacciones"].find_one(
            {"_id": ObjectId(transaccion_id)}
        )
        if not transaccion:
            raise HTTPException(status_code=404, detail="Transacción no encontrada")
        
        transaccion["_id"] = str(transaccion["_id"])
        return {"success": True, "data": transaccion}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/")
async def crear_transaccion(
    transaccion: TransaccionCreate,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Crear una nueva transacción"""
    try:
        doc = {
            "descripcion": transaccion.descripcion,
            "monto": transaccion.monto,
            "categoria_id": transaccion.categoria_id,
            "usuario_id": transaccion.usuario_id,
            "tipo": transaccion.tipo,
            "notas": transaccion.notas,
            "fecha": transaccion.fecha or datetime.utcnow(),
            "estado": "completado",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        resultado = await db["transacciones"].insert_one(doc)
        doc["_id"] = str(resultado.inserted_id)
        
        return {
            "success": True,
            "data": doc,
            "message": "Transacción creada exitosamente"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{transaccion_id}")
async def actualizar_transaccion(
    transaccion_id: str,
    transaccion: TransaccionUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Actualizar una transacción"""
    try:
        update_data = transaccion.dict(exclude_unset=True)
        update_data["updated_at"] = datetime.utcnow()
        
        resultado = await db["transacciones"].update_one(
            {"_id": ObjectId(transaccion_id)},
            {"$set": update_data}
        )
        
        if resultado.matched_count == 0:
            raise HTTPException(status_code=404, detail="Transacción no encontrada")
        
        transaccion_actualizada = await db["transacciones"].find_one(
            {"_id": ObjectId(transaccion_id)}
        )
        transaccion_actualizada["_id"] = str(transaccion_actualizada["_id"])
        
        return {
            "success": True,
            "data": transaccion_actualizada,
            "message": "Transacción actualizada exitosamente"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{transaccion_id}")
async def eliminar_transaccion(
    transaccion_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Eliminar una transacción"""
    try:
        resultado = await db["transacciones"].delete_one(
            {"_id": ObjectId(transaccion_id)}
        )
        
        if resultado.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Transacción no encontrada")
        
        return {
            "success": True,
            "message": "Transacción eliminada exitosamente"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/resumen/mensual")
async def obtener_resumen(
    usuario_id: str = Query(...),
    mes: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Obtener resumen de transacciones"""
    try:
        filtros = [
            {"$match": {"usuario_id": usuario_id}},
            {
                "$group": {
                    "_id": "$tipo",
                    "total": {"$sum": "$monto"},
                    "cantidad": {"$sum": 1}
                }
            }
        ]
        
        resultado = await db["transacciones"].aggregate(filtros).to_list(None)
        
        return {
            "success": True,
            "data": resultado
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
