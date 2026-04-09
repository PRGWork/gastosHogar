from fastapi import APIRouter, HTTPException, status, Depends, Query
from bson.objectid import ObjectId
from datetime import datetime
from typing import Optional

from app.main import db
from app.schemas import GrupoCreate, GrupoResponse, OperacionResponse, ListaResponse
from app.security import get_current_user

router = APIRouter()

@router.post("/", response_model=GrupoResponse)
async def crear_grupo(
    datos: GrupoCreate,
    usuario_id: str = Depends(get_current_user)
):
    """Crea un nuevo grupo"""
    
    usuarios_col = db["usuarios"]
    grupos_col = db["grupos"]
    invitaciones_col = db["invitaciones"]
    
    # Obtener usuario actual
    usuario = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    # Crear grupo
    nuevo_grupo = {
        "nombre": datos.nombre,
        "descripcion": datos.descripcion or "",
        "admin_id": usuario_id,
        "miembros": [usuario["email"]],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    resultado = await grupos_col.insert_one(nuevo_grupo)
    grupo_id = str(resultado.inserted_id)
    
    # Crear invitación para el admin
    await invitaciones_col.insert_one({
        "email": usuario["email"],
        "grupo_id": grupo_id,
        "rol_en_grupo": "admin",
        "estado": "aceptada",
        "fecha_invitacion": datetime.utcnow(),
        "fecha_respuesta": datetime.utcnow()
    })
    
    return GrupoResponse(
        id=grupo_id,
        nombre=nuevo_grupo["nombre"],
        descripcion=nuevo_grupo["descripcion"],
        admin_id=nuevo_grupo["admin_id"],
        miembros=nuevo_grupo["miembros"],
        created_at=nuevo_grupo["created_at"],
        updated_at=nuevo_grupo["updated_at"]
    )

@router.get("/", response_model=ListaResponse)
async def listar_mis_grupos(
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    usuario_id: str = Depends(get_current_user)
):
    """Lista los grupos del usuario actual"""
    
    usuarios_col = db["usuarios"]
    grupos_col = db["grupos"]
    invitaciones_col = db["invitaciones"]
    
    # Obtener email del usuario
    usuario = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    # Obtener grupos donde el usuario es miembro
    skip = (pagina - 1) * por_pagina
    invitaciones = await invitaciones_col.find({
        "email": usuario["email"],
        "estado": "aceptada"
    }).skip(skip).limit(por_pagina).to_list(length=por_pagina)
    
    total = await invitaciones_col.count_documents({
        "email": usuario["email"],
        "estado": "aceptada"
    })
    
    grupos_data = []
    for invitacion in invitaciones:
        grupo = await grupos_col.find_one({"_id": ObjectId(invitacion["grupo_id"])})
        if grupo:
            grupos_data.append({
                "id": invitacion["grupo_id"],
                "nombre": grupo["nombre"],
                "descripcion": grupo["descripcion"],
                "admin_id": grupo["admin_id"],
                "mi_rol": invitacion["rol_en_grupo"],
                "created_at": grupo["created_at"]
            })
    
    return ListaResponse(
        items=grupos_data,
        total=total,
        pagina=pagina,
        por_pagina=por_pagina
    )

@router.get("/{grupo_id}", response_model=GrupoResponse)
async def obtener_grupo(
    grupo_id: str,
    usuario_id: str = Depends(get_current_user)
):
    """Obtiene los detalles de un grupo"""
    
    grupos_col = db["grupos"]
    
    grupo = await grupos_col.find_one({"_id": ObjectId(grupo_id)})
    if not grupo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Grupo no encontrado"
        )
    
    return GrupoResponse(
        id=grupo_id,
        nombre=grupo["nombre"],
        descripcion=grupo["descripcion"],
        admin_id=grupo["admin_id"],
        miembros=grupo.get("miembros", []),
        created_at=grupo["created_at"],
        updated_at=grupo["updated_at"]
    )

@router.put("/{grupo_id}", response_model=GrupoResponse)
async def actualizar_grupo(
    grupo_id: str,
    datos: GrupoCreate,
    usuario_id: str = Depends(get_current_user)
):
    """Actualiza un grupo (solo el admin)"""
    
    grupos_col = db["grupos"]
    
    grupo = await grupos_col.find_one({"_id": ObjectId(grupo_id)})
    if not grupo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Grupo no encontrado"
        )
    
    # Verificar que es el admin
    if grupo["admin_id"] != usuario_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el admin puede actualizar el grupo"
        )
    
    # Actualizar
    actualizar = {
        "nombre": datos.nombre,
        "descripcion": datos.descripcion or "",
        "updated_at": datetime.utcnow()
    }
    
    await grupos_col.update_one(
        {"_id": ObjectId(grupo_id)},
        {"$set": actualizar}
    )
    
    grupo_actualizado = await grupos_col.find_one({"_id": ObjectId(grupo_id)})
    
    return GrupoResponse(
        id=grupo_id,
        nombre=grupo_actualizado["nombre"],
        descripcion=grupo_actualizado["descripcion"],
        admin_id=grupo_actualizado["admin_id"],
        miembros=grupo_actualizado.get("miembros", []),
        created_at=grupo_actualizado["created_at"],
        updated_at=grupo_actualizado["updated_at"]
    )

@router.delete("/{grupo_id}")
async def eliminar_grupo(
    grupo_id: str,
    usuario_id: str = Depends(get_current_user)
):
    """Elimina un grupo (solo el admin)"""
    
    grupos_col = db["grupos"]
    invitaciones_col = db["invitaciones"]
    
    grupo = await grupos_col.find_one({"_id": ObjectId(grupo_id)})
    if not grupo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Grupo no encontrado"
        )
    
    # Verificar que es el admin
    if grupo["admin_id"] != usuario_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el admin puede eliminar el grupo"
        )
    
    # Eliminar grupo e invitaciones
    await grupos_col.delete_one({"_id": ObjectId(grupo_id)})
    await invitaciones_col.delete_many({"grupo_id": grupo_id})
    
    return OperacionResponse(
        success=True,
        mensaje="Grupo eliminado"
    )
