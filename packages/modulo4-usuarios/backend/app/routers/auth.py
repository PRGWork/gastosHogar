from fastapi import APIRouter, HTTPException, status, Depends
from bson.objectid import ObjectId
from datetime import timedelta
from typing import Optional

from app.main import db
from app.schemas import (
    UsuarioCreate, UsuarioLogin, UsuarioResponse, TokenResponse,
    UsuarioUpdate, OperacionResponse
)
from app.security import (
    hash_password, verify_password, create_access_token,
    create_refresh_token, get_current_user, verify_token
)
from app.config import settings

router = APIRouter()

@router.post("/register", response_model=TokenResponse)
async def register(usuario: UsuarioCreate):
    """Registra un nuevo usuario"""
    
    # Validar que el email no exista
    usuarios_col = db["usuarios"]
    existe = await usuarios_col.find_one({"email": usuario.email})
    if existe:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El email ya está registrado"
        )
    
    # Validar longitud de contraseña
    if len(usuario.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña debe tener al menos 6 caracteres"
        )
    
    # Crear usuario
    nuevo_usuario = {
        "email": usuario.email,
        "nombre": usuario.nombre,
        "password_hash": hash_password(usuario.password),
        "activo": True,
        "email_verificado": False,
        "roles": ["usuario"],  # Rol por defecto
        "created_at": None,
        "updated_at": None
    }
    
    resultado = await usuarios_col.insert_one(nuevo_usuario)
    usuario_id = str(resultado.inserted_id)
    
    # Crear tokens
    access_token = create_access_token({"sub": usuario_id})
    refresh_token = create_refresh_token({"sub": usuario_id})
    
    # Obtener datos del usuario creado
    usuario_creado = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        usuario=UsuarioResponse(
            id=usuario_id,
            email=usuario_creado["email"],
            nombre=usuario_creado["nombre"],
            activo=usuario_creado["activo"],
            email_verificado=usuario_creado["email_verificado"],
            roles=usuario_creado.get("roles", []),
            created_at=usuario_creado.get("created_at"),
            updated_at=usuario_creado.get("updated_at")
        )
    )

@router.post("/login", response_model=TokenResponse)
async def login(credenciales: UsuarioLogin):
    """Inicia sesión y devuelve tokens JWT"""
    
    usuarios_col = db["usuarios"]
    
    # Buscar usuario por email
    usuario = await usuarios_col.find_one({"email": credenciales.email})
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas"
        )
    
    # Verificar contraseña
    if not verify_password(credenciales.password, usuario["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas"
        )
    
    # Verificar que está activo
    if not usuario.get("activo", False):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario inactivo"
        )
    
    # Crear tokens
    usuario_id = str(usuario["_id"])
    access_token = create_access_token({"sub": usuario_id})
    refresh_token = create_refresh_token({"sub": usuario_id})
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        usuario=UsuarioResponse(
            id=usuario_id,
            email=usuario["email"],
            nombre=usuario["nombre"],
            activo=usuario["activo"],
            email_verificado=usuario.get("email_verificado", False),
            roles=usuario.get("roles", []),
            created_at=usuario.get("created_at"),
            updated_at=usuario.get("updated_at")
        )
    )

@router.post("/refresh", response_model=TokenResponse)
async def refresh(usuario_id: str = Depends(get_current_user)):
    """Genera un nuevo access token usando el refresh token"""
    
    usuarios_col = db["usuarios"]
    
    # Obtener usuario
    usuario = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no encontrado"
        )
    
    # Crear nuevo access token
    access_token = create_access_token({"sub": usuario_id})
    refresh_token = create_refresh_token({"sub": usuario_id})
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        usuario=UsuarioResponse(
            id=usuario_id,
            email=usuario["email"],
            nombre=usuario["nombre"],
            activo=usuario["activo"],
            email_verificado=usuario.get("email_verificado", False),
            roles=usuario.get("roles", []),
            created_at=usuario.get("created_at"),
            updated_at=usuario.get("updated_at")
        )
    )

@router.get("/me", response_model=UsuarioResponse)
async def get_current_user_info(usuario_id: str = Depends(get_current_user)):
    """Obtiene la información del usuario actual"""
    
    usuarios_col = db["usuarios"]
    usuario = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    return UsuarioResponse(
        id=usuario_id,
        email=usuario["email"],
        nombre=usuario["nombre"],
        activo=usuario["activo"],
        email_verificado=usuario.get("email_verificado", False),
        roles=usuario.get("roles", []),
        created_at=usuario.get("created_at"),
        updated_at=usuario.get("updated_at")
    )

@router.put("/me", response_model=UsuarioResponse)
async def update_current_user(
    datos: UsuarioUpdate,
    usuario_id: str = Depends(get_current_user)
):
    """Actualiza los datos del usuario actual"""
    
    usuarios_col = db["usuarios"]
    
    # Validar que el email no esté en uso
    if datos.email:
        existe = await usuarios_col.find_one({
            "email": datos.email,
            "_id": {"$ne": ObjectId(usuario_id)}
        })
        if existe:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El email ya está en uso"
            )
    
    # Actualizar usuario
    actualizar = {}
    if datos.nombre:
        actualizar["nombre"] = datos.nombre
    if datos.email:
        actualizar["email"] = datos.email
    
    await usuarios_col.update_one(
        {"_id": ObjectId(usuario_id)},
        {"$set": actualizar}
    )
    
    # Obtener usuario actualizado
    usuario = await usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    return UsuarioResponse(
        id=usuario_id,
        email=usuario["email"],
        nombre=usuario["nombre"],
        activo=usuario["activo"],
        email_verificado=usuario.get("email_verificado", False),
        roles=usuario.get("roles", []),
        created_at=usuario.get("created_at"),
        updated_at=usuario.get("updated_at")
    )
