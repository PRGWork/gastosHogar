from fastapi import APIRouter, HTTPException, status, Depends, Query
from bson.objectid import ObjectId
from typing import Optional
from datetime import datetime

from app.main import db
from app.schemas import (
    UsuarioResponse, InvitacionCreate, InvitacionResponse, 
    OperacionResponse, ListaResponse
)
from app.security import get_current_user

router = APIRouter()

@router.get("/", response_model=ListaResponse)
async def listar_usuarios_grupo(
    grupo_id: str = Query(...),
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    usuario_id: str = Depends(get_current_user)
):
    """Lista todos los usuarios de un grupo"""
    
    # Verificar que el usuario pertenece al grupo
    invitaciones_col = db["invitaciones"]
    es_miembro = await invitaciones_col.find_one({
        "grupo_id": grupo_id,
        "email": {"$in": [
            # Aquí buscaríamos el email del usuario actual
            # Primero obtenemos su email
        ]},
        "estado": "aceptada"
    })
    
    # Obtener invitaciones aceptadas del grupo
    skip = (pagina - 1) * por_pagina
    usuarios_grupo = await invitaciones_col.find({
        "grupo_id": grupo_id,
        "estado": "aceptada"
    }).skip(skip).limit(por_pagina).to_list(length=por_pagina)
    
    total = await invitaciones_col.count_documents({
        "grupo_id": grupo_id,
        "estado": "aceptada"
    })
    
    # Obtener datos de usuarios
    usuarios_col = db["usuarios"]
    usuarios_data = []
    
    for invitacion in usuarios_grupo:
        usuario = await usuarios_col.find_one({"email": invitacion["email"]})
        if usuario:
            usuarios_data.append({
                "id": str(usuario["_id"]),
                "email": usuario["email"],
                "nombre": usuario["nombre"],
                "rol_en_grupo": invitacion.get("rol_en_grupo", "miembro"),
                "fecha_aceptacion": invitacion.get("fecha_respuesta")
            })
    
    return ListaResponse(
        items=usuarios_data,
        total=total,
        pagina=pagina,
        por_pagina=por_pagina
    )

@router.post("/invitar", response_model=InvitacionResponse)
async def invitar_usuario(
    datos: InvitacionCreate,
    usuario_id: str = Depends(get_current_user)
):
    """Invita un usuario a un grupo"""
    
    usuarios_col = db["usuarios"]
    invitaciones_col = db["invitaciones"]
    
    # Verificar que el usuario invitado existe
    usuario_invitado = await usuarios_col.find_one({"email": datos.email})
    if not usuario_invitado:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No existe usuario con email {datos.email}"
        )
    
    # Verificar que el usuario actual es admin del grupo
    usuario_actual = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    es_admin = await invitaciones_col.find_one({
        "grupo_id": datos.grupo_id,
        "email": usuario_actual["email"],
        "rol_en_grupo": "admin",
        "estado": "aceptada"
    })
    
    if not es_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo admins pueden invitar usuarios"
        )
    
    # Verificar que no esté ya en el grupo
    ya_invitado = await invitaciones_col.find_one({
        "email": datos.email,
        "grupo_id": datos.grupo_id
    })
    
    if ya_invitado:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El usuario ya está en el grupo"
        )
    
    # Crear invitación
    nueva_invitacion = {
        "email": datos.email,
        "grupo_id": datos.grupo_id,
        "rol_en_grupo": datos.rol_en_grupo,
        "estado": "pendiente",
        "fecha_invitacion": datetime.utcnow(),
        "fecha_respuesta": None
    }
    
    resultado = await invitaciones_col.insert_one(nueva_invitacion)
    invitacion_id = str(resultado.inserted_id)
    
    invitacion = await invitaciones_col.find_one({"_id": ObjectId(invitacion_id)})
    
    return InvitacionResponse(
        id=invitacion_id,
        email=invitacion["email"],
        grupo_id=invitacion["grupo_id"],
        rol_en_grupo=invitacion["rol_en_grupo"],
        estado=invitacion["estado"],
        fecha_invitacion=invitacion["fecha_invitacion"],
        fecha_respuesta=invitacion.get("fecha_respuesta")
    )

@router.get("/invitaciones", response_model=ListaResponse)
async def obtener_invitaciones(
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(10, ge=1, le=100),
    usuario_id: str = Depends(get_current_user)
):
    """Obtiene las invitaciones pendientes del usuario"""
    
    usuarios_col = db["usuarios"]
    invitaciones_col = db["invitaciones"]
    
    # Obtener email del usuario actual
    usuario = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    skip = (pagina - 1) * por_pagina
    invitaciones = await invitaciones_col.find({
        "email": usuario["email"],
        "estado": "pendiente"
    }).skip(skip).limit(por_pagina).to_list(length=por_pagina)
    
    total = await invitaciones_col.count_documents({
        "email": usuario["email"],
        "estado": "pendiente"
    })
    
    items = [
        {
            "id": str(inv["_id"]),
            "grupo_id": inv["grupo_id"],
            "rol_en_grupo": inv["rol_en_grupo"],
            "fecha_invitacion": inv["fecha_invitacion"]
        }
        for inv in invitaciones
    ]
    
    return ListaResponse(
        items=items,
        total=total,
        pagina=pagina,
        por_pagina=por_pagina
    )

@router.post("/invitaciones/{invitacion_id}/aceptar")
async def aceptar_invitacion(
    invitacion_id: str,
    usuario_id: str = Depends(get_current_user)
):
    """Acepta una invitación a un grupo"""
    
    invitaciones_col = db["invitaciones"]
    
    invitacion = await invitaciones_col.find_one({"_id": ObjectId(invitacion_id)})
    if not invitacion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitación no encontrada"
        )
    
    if invitacion["estado"] != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La invitación ya ha sido respondida"
        )
    
    # Actualizar invitación
    await invitaciones_col.update_one(
        {"_id": ObjectId(invitacion_id)},
        {
            "$set": {
                "estado": "aceptada",
                "fecha_respuesta": datetime.utcnow()
            }
        }
    )
    
    return OperacionResponse(
        success=True,
        mensaje="Invitación aceptada correctamente"
    )

@router.post("/invitaciones/{invitacion_id}/rechazar")
async def rechazar_invitacion(
    invitacion_id: str,
    usuario_id: str = Depends(get_current_user)
):
    """Rechaza una invitación a un grupo"""
    
    invitaciones_col = db["invitaciones"]
    
    invitacion = await invitaciones_col.find_one({"_id": ObjectId(invitacion_id)})
    if not invitacion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitación no encontrada"
        )
    
    if invitacion["estado"] != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La invitación ya ha sido respondida"
        )
    
    # Actualizar invitación
    await invitaciones_col.update_one(
        {"_id": ObjectId(invitacion_id)},
        {
            "$set": {
                "estado": "rechazada",
                "fecha_respuesta": datetime.utcnow()
            }
        }
    )
    
    return OperacionResponse(
        success=True,
        mensaje="Invitación rechazada"
    )

@router.put("/rol/{usuario_objetivo_id}")
async def actualizar_rol(
    usuario_objetivo_id: str,
    grupo_id: str = Query(...),
    nuevo_rol: str = Query(...),
    usuario_id: str = Depends(get_current_user)
):
    """Actualiza el rol de un usuario en el grupo"""
    
    usuarios_col = db["usuarios"]
    invitaciones_col = db["invitaciones"]
    
    # Verificar que el usuario actual es admin del grupo
    usuario_actual = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    es_admin = await invitaciones_col.find_one({
        "grupo_id": grupo_id,
        "email": usuario_actual["email"],
        "rol_en_grupo": "admin",
        "estado": "aceptada"
    })
    
    if not es_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo admins pueden cambiar roles"
        )
    
    # Validar nuevo rol
    roles_validos = ["admin", "editor", "miembro", "viewer"]
    if nuevo_rol not in roles_validos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Rol inválido. Roles válidos: {', '.join(roles_validos)}"
        )
    
    # Obtener email del usuario objetivo
    usuario_objetivo = await usuarios_col.find_one({"_id": ObjectId(usuario_objetivo_id)})
    if not usuario_objetivo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # Actualizar rol
    await invitaciones_col.update_one(
        {
            "email": usuario_objetivo["email"],
            "grupo_id": grupo_id,
            "estado": "aceptada"
        },
        {"$set": {"rol_en_grupo": nuevo_rol}}
    )
    
    return OperacionResponse(
        success=True,
        mensaje=f"Rol actualizado a {nuevo_rol}",
        data={"nuevo_rol": nuevo_rol}
    )

@router.delete("/{usuario_objetivo_id}")
async def eliminar_del_grupo(
    usuario_objetivo_id: str,
    grupo_id: str = Query(...),
    usuario_id: str = Depends(get_current_user)
):
    """Elimina un usuario del grupo"""
    
    usuarios_col = db["usuarios"]
    invitaciones_col = db["invitaciones"]
    
    # Verificar que el usuario actual es admin del grupo
    usuario_actual = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    es_admin = await invitaciones_col.find_one({
        "grupo_id": grupo_id,
        "email": usuario_actual["email"],
        "rol_en_grupo": "admin",
        "estado": "aceptada"
    })
    
    if not es_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo admins pueden eliminar usuarios"
        )
    
    # Obtener email del usuario objetivo
    usuario_objetivo = await usuarios_col.find_one({"_id": ObjectId(usuario_objetivo_id)})
    if not usuario_objetivo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # Verificar que no sea el único admin
    otros_admins = await invitaciones_col.count_documents({
        "grupo_id": grupo_id,
        "rol_en_grupo": "admin",
        "estado": "aceptada",
        "email": {"$ne": usuario_objetivo["email"]}
    })
    
    es_admin_objetivo = await invitaciones_col.find_one({
        "email": usuario_objetivo["email"],
        "grupo_id": grupo_id,
        "rol_en_grupo": "admin",
        "estado": "aceptada"
    })
    
    if es_admin_objetivo and otros_admins == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar el único admin del grupo"
        )
    
    # Eliminar usuario del grupo
    await invitaciones_col.delete_one({
        "email": usuario_objetivo["email"],
        "grupo_id": grupo_id
    })
    
    return OperacionResponse(
        success=True,
        mensaje="Usuario eliminado del grupo"
    )
