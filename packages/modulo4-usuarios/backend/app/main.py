from fastapi import FastAPI, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.security import verify_token
from contextlib import asynccontextmanager
from typing import Optional
from bson.objectid import ObjectId

# Cliente MongoDB global
mongodb_client: AsyncIOMotorClient = None
db = None

async def connect_to_mongo():
    global mongodb_client, db
    mongodb_client = AsyncIOMotorClient(settings.database_url)
    db = mongodb_client[settings.database_name]
    
    # Crear índices
    usuarios_col = db["usuarios"]
    await usuarios_col.create_index("email", unique=True)
    
    grupos_col = db["grupos"]
    await grupos_col.create_index("admin_id")
    
    invitaciones_col = db["invitaciones"]
    await invitaciones_col.create_index("email")
    await invitaciones_col.create_index("grupo_id")
    
    print("✅ Conectado a MongoDB - Módulo 4")

async def close_mongo_connection():
    global mongodb_client
    if mongodb_client:
        mongodb_client.close()
    print("❌ Desconectado de MongoDB - Módulo 4")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, usuarios, grupos

app = FastAPI(
    title="Módulo 4 - Usuarios y Autenticación",
    description="API para gestión de usuarios, autenticación y permisos",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rutas
app.include_router(auth.router, prefix="/api/auth", tags=["autenticación"])
app.include_router(usuarios.router, prefix="/api/usuarios", tags=["usuarios"])
app.include_router(grupos.router, prefix="/api/grupos", tags=["grupos"])

@app.get("/api/health")
async def health():
    """Verifica el estado de la API"""
    return {"status": "ok", "modulo": "Usuarios y Autenticación"}
