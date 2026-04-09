from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from motor.motor_asyncio import AsyncClient
from app.config import settings
from app.routers import categorias

mongodb_client: AsyncClient = None
_db = None

async def connect_to_mongo():
    global mongodb_client, _db
    mongodb_client = AsyncClient(settings.database_url)
    _db = mongodb_client[settings.database_name]
    print("✅ Conectado a MongoDB")

async def close_mongo_connection():
    global mongodb_client
    if mongodb_client:
        mongodb_client.close()
    print("❌ Desconectado de MongoDB")

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()

app = FastAPI(
    title="Módulo 2 - Categorías y Presupuestos",
    description="API para gestión de categorías y presupuestos",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(categorias.router, prefix="/api")

@app.get("/health")
async def health():
    return {
        "status": "OK",
        "message": "Módulo 2 - Categorías y Presupuestos funcionando"
    }


def get_db():
    return _db
