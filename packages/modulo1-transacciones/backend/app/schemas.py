from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class TransaccionBase(BaseModel):
    descripcion: str = Field(..., min_length=1, max_length=255)
    monto: float = Field(..., gt=0)
    categoria_id: str
    usuario_id: str
    tipo: str = Field(default="gasto", pattern="^(gasto|ingreso)$")
    notas: Optional[str] = None
    fecha: Optional[datetime] = None

class TransaccionCreate(TransaccionBase):
    pass

class TransaccionUpdate(BaseModel):
    descripcion: Optional[str] = None
    monto: Optional[float] = None
    categoria_id: Optional[str] = None
    tipo: Optional[str] = None
    notas: Optional[str] = None

class Transaccion(TransaccionBase):
    id: str = Field(alias="_id")
    estado: str = "completado"
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True

class TransaccionPaginado(BaseModel):
    success: bool
    data: List[Transaccion]
    pagination: dict

class ResumenResponse(BaseModel):
    success: bool
    data: List[dict]

class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    details: Optional[str] = None
