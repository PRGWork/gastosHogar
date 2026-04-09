# 🚀 Setup Rápido - Módulo 4: Usuarios y Autenticación

## Requisitos Previos
- **Python 3.9+**
- **Node.js 18+**
- **npm o yarn**
- **MongoDB** (local en `mongodb://localhost:27017` o MongoDB Atlas)

## Instalación Backend

### 1. Terminal 1 - Backend

```bash
# Navegar a la carpeta del backend
cd packages/modulo4-usuarios/backend

# Crear entorno virtual
python -m venv venv

# Activar entorno (Windows)
venv\Scripts\activate

# Activar entorno (Linux/Mac)
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env

# Editar .env si es necesario
# (Cambiar DATABASE_URL si usas MongoDB Atlas)

# Ejecutar
python main.py
```

✅ Backend corriendo en: `http://localhost:5004`

## Instalación Frontend

### 2. Terminal 2 - Frontend

```bash
# Navegar a la carpeta del frontend
cd packages/modulo4-usuarios/frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Ejecutar
npm start
```

✅ Frontend corriendo en: `http://localhost:3004`

## Primeros Pasos

1. Abre `http://localhost:3004` en tu navegador
2. Haz clic en "Regístrate"
3. Crea una cuenta con un email y contraseña
4. Una vez dentro, crea un grupo
5. Invita a otros usuarios a tu grupo

## Estructura MongoDB

Se crean automáticamente las colecciones:
- `usuarios` - Usuarios registrados
- `grupos` - Grupos/familias
- `invitaciones` - Invitaciones pendientes

## Troubleshooting

### MongoDB no conecta
```bash
# Verificar que MongoDB está corriendo
# Si es local:
mongod

# Si es MongoDB Atlas, actualizar DATABASE_URL en .env
# DATABASE_URL=mongodb+srv://usuario:password@cluster.mongodb.net/gestion_hogar
```

### Port ya en uso
```bash
# Backend en puerto diferente
# Editar app/config.py: port = 5005

# Frontend en puerto diferente
# Editar package.json: "start": "PORT=3005 react-scripts start"
```

### CORS Error
```bash
# Asegurar que .env tiene:
# CORS_ORIGINS=["http://localhost:3004"]
```

## API Docs

Una vez que backend está corriendo, accede a:
- Swagger UI: `http://localhost:5004/docs`
- ReDoc: `http://localhost:5004/redoc`

## Desarrollo

```bash
# Backend (hot reload activado)
python main.py

# Frontend (hot reload activado)
npm start
```

## Build para Producción

```bash
# Frontend
npm run build

# Backend (usar gunicorn o similar en producción)
pip install gunicorn
gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
```

## Siguientes Pasos

1. Integrar con módulos 1, 2, 3
2. Implementar refresh token automático
3. Agregar validación de email
4. Agregar restablecimiento de contraseña

¿Preguntas? Revisar README.md completo o contactar al equipo.
