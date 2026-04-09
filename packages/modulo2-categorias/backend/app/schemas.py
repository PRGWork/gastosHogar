from typing import Optional
from pydantic import BaseModel, Field

class CategoriaCreate(BaseModel):
    usuario_id: str = Field(..., min_length=1)
    nombre: str = Field(..., min_length=1)
    icono: Optional[str] = None

class CategoriaUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1)
    icono: Optional[str] = None

class PresupuestoCreate(BaseModel):
    usuario_id: str = Field(..., min_length=1)
    categoria_id: str = Field(..., min_length=1)
    monto: float = Field(..., gt=0)
    periodo: Optional[str] = Field("mensual")

class PresupuestoUpdate(BaseModel):
    usuario_id: str = Field(..., min_length=1)
    categoria_id: str = Field(..., min_length=1)
    monto: float = Field(..., gt=0)
    periodo: Optional[str] = Field("mensual")
