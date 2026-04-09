from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# ==================== USUARIO ====================
class UsuarioBase(BaseModel):
    email: EmailStr
    nombre: str

class UsuarioCreate(UsuarioBase):
    password: str

class UsuarioLogin(BaseModel):
    email: EmailStr
    password: str

class UsuarioResponse(UsuarioBase):
    id: Optional[str] = Field(None, alias="_id")
    activo: bool
    email_verificado: bool
    roles: List[str] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True

class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    email: Optional[EmailStr] = None

# ==================== ROL ====================
class RolCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None

class RolResponse(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    nombre: str
    descripcion: Optional[str] = None
    permisos: List[str] = []
    
    class Config:
        populate_by_name = True

# ==================== PERMISO ====================
class PermisoCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    categoria: str  # transacciones, categorias, reportes, usuarios

class PermisoResponse(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    nombre: str
    descripcion: Optional[str] = None
    categoria: str
    
    class Config:
        populate_by_name = True

# ==================== GRUPO/FAMILIA ====================
class GrupoCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None

class GrupoResponse(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    nombre: str
    descripcion: Optional[str] = None
    admin_id: str
    miembros: List[str] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True

# ==================== INVITACIÓN ====================
class InvitacionCreate(BaseModel):
    email: EmailStr
    grupo_id: str
    rol_en_grupo: str = "miembro"  # admin, editor, miembro, viewer

class InvitacionResponse(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    email: EmailStr
    grupo_id: str
    rol_en_grupo: str
    estado: str  # pendiente, aceptada, rechazada
    fecha_invitacion: datetime
    fecha_respuesta: Optional[datetime] = None
    
    class Config:
        populate_by_name = True

# ==================== TOKEN ====================
class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    usuario: UsuarioResponse

class TokenRefreshRequest(BaseModel):
    refresh_token: str

# ==================== RESPUESTAS ====================
class OperacionResponse(BaseModel):
    success: bool
    mensaje: str
    data: Optional[dict] = None

class ListaResponse(BaseModel):
    items: List[dict]
    total: int
    pagina: int
    por_pagina: int
