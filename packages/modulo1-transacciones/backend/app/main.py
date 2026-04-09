from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.routers import transacciones

# Cliente MongoDB global
mongodb_client: AsyncIOMotorClient = None
db = None

async def connect_to_mongo():
    global mongodb_client, db
    mongodb_client = AsyncIOMotorClient(settings.database_url)
    db = mongodb_client[settings.database_name]
    print("✅ Conectado a MongoDB")

async def close_mongo_connection():
    global mongodb_client
    if mongodb_client:
        mongodb_client.close()
    print("❌ Desconectado de MongoDB")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(
    title="Módulo 1 - Gestión de Transacciones",
    description="API para gestión de transacciones",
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
app.include_router(transacciones.router, prefix="/api/transacciones", tags=["transacciones"])

@app.get("/health")
async def health():
    return {
        "status": "OK",
        "message": "Módulo 1 - Transacciones funcionando"
    }

def get_db():
    return db
