# Setup Proyecto - Guía Completa

## 📋 Requisitos Sistema

- **Python 3.9+** ([descargar](https://www.python.org/downloads/))
- **Node.js 18+** ([descargar](https://nodejs.org/))
- **MongoDB** - Opción 1: Local ([descargar](https://www.mongodb.com/try/download/community)) o Opción 2: Cloud ([Atlas](https://www.mongodb.com/cloud/atlas))
- **Git** (recomendado)

## 🚀 Instalación Rápida (5 minutos)

### 1️⃣ Backend (Python + FastAPI)

```bash
cd packages/modulo1-transacciones/backend

# Crear entorno virtual
python -m venv venv

# Activar (elige según tu SO)
venv\Scripts\activate          # Windows (PowerShell)
source venv/bin/activate       # Windows (Git Bash) / Mac / Linux

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables
cp .env.example .env
# EDITA .env si necesitas cambiar DATABASE_URL o PORT

# Ejecutar servidor
python main.py
```

**Si todo está bien, verás:**
```
✅ Conectado a MongoDB
INFO:     Started server process [xxxx]
INFO:     Uvicorn running on http://0.0.0.0:5001
```

### 2️⃣ Frontend (React)

**En otra terminal:**

```bash
cd packages/modulo1-transacciones/frontend

# Instalar dependencias
npm install

# Crear variables de entorno
echo REACT_APP_API_URL=http://localhost:5001/api > .env

# Ejecutar en desarrollo
npm start
```

**Si todo está bien, se abrirá:**
- Navegador en http://localhost:3000
- Dashboard con formulario y listado

## 📡 Verificar que todo funciona

```bash
# Health check del backend
curl http://localhost:5001/health

# Frontend accesible
# Abrir: http://localhost:3000

# Documentación API interactiva
# Abrir: http://localhost:5001/docs
```

## 🔧 Configuración Avanzada

### MongoDB Local

```bash
# Windows
mongod

# Mac (si instalaste con Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### MongoDB Atlas (Cloud)

1. Crear cuenta en https://www.mongodb.com/cloud/atlas
2. Crear un cluster gratuito
3. Copiar connection string
4. En `backend/.env`:

```env
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
```

### Puertos Personalizados

En `backend/.env`:
```env
PORT=5002  # Cambiar de 5001 a 5002
```

En `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5002/api
```

## 📁 Estructura de Proyectos

```
modulo1-transacciones/
├── backend/             (Servidor FastAPI)
│   ├── app/
│   │   ├── main.py     (FastAPI app)
│   │   ├── config.py   (Config)
│   │   ├── schemas.py  (Modelos Pydantic)
│   │   └── routers/
│   │       └── transacciones.py
│   ├── requirements.txt
│   ├── .env.example
│   └── main.py         (Entry point)
│
└── frontend/            (Cliente React)
    ├── public/
    ├── src/
    │   ├── components/  (UI components)
    │   ├── services/    (API calls)
    │   ├── pages/       (Páginas)
    │   └── App.jsx
    └── package.json
```

## 🧪 Probar la Aplicación

### 1. Crear una transacción (desde UI)
1. Ir a http://localhost:3000
2. Llenar el formulario con:
   - Descripción: "Compra de prueba"
   - Monto: 100
   - Categoría: Comida
   - Tipo: Gasto
3. Click "Guardar Transacción"

### 2. Probar con cURL (opcional)

```bash
# Crear transacción
curl -X POST http://localhost:5001/api/transacciones \
  -H "Content-Type: application/json" \
  -d '{
    "descripcion": "Compra en supermercado",
    "monto": 150.50,
    "categoria_id": "comida",
    "usuario_id": "1",
    "tipo": "gasto"
  }'

# Obtener transacciones
curl "http://localhost:5001/api/transacciones?usuario_id=1"

# Ver resumen
curl "http://localhost:5001/api/transacciones/resumen/mensual?usuario_id=1"
```

## 🐛 Solucionar Problemas

### "ModuleNotFoundError: No module named 'fastapi'"

```bash
# Asegúrate que el venv está activado
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux

# Reinstala dependencias
pip install -r requirements.txt
```

### "Port 5001 already in use"

```bash
# Cambiar puerto en backend/.env
PORT=5002

# Y actualizar frontend/.env
REACT_APP_API_URL=http://localhost:5002/api
```

### "MongoServerError: [Errno 111] Connection refused"

- MongoDB no está corriendo
- Soluciones:
  - Iniciar MongoDB localmente: `mongod`
  - O usar MongoDB Atlas (cloud)

### "CORS error" en el navegador

Verificar que `CORS_ORIGINS` en `.env` incluye tu frontend:

```env
CORS_ORIGINS=http://localhost:3000
```

## 📚 URLs Importantes

| URL | Descripción |
|-----|-------------|
| http://localhost:5001 | Backend FastAPI |
| http://localhost:5001/health | Status del servidor |
| http://localhost:5001/docs | Documentación Swagger |
| http://localhost:5001/redoc | Documentación ReDoc |
| http://localhost:3000 | Frontend React |

## 🔄 Workflow Típico

```bash
# Terminal 1: Backend
cd packages/modulo1-transacciones/backend
source venv/bin/activate  # Activar entorno
python main.py            # Iniciar servidor

# Terminal 2: Frontend
cd packages/modulo1-transacciones/frontend
npm start                 # Iniciar React

# Terminal 3: Desarrollo (opcional)
# Aquí puedes ejecutar otros comandos o verificaciones
```

## 📦 Scripts Útiles

```bash
# Limpiar dependencias y reinstalar
pip install -r requirements.txt --force-reinstall

# Ver versiones instaladas
pip list

# Generar dependencias nuevas
pip freeze > requirements.txt

# Desactivar entorno virtual
deactivate
```

## 🎓 Próximos Pasos

1. **Explorar la API**: http://localhost:5001/docs
2. **Modificar estilos**: `frontend/src/components/*.css`
3. **Agregar más categorías**: Editar `Dashboard.jsx`
4. **Conectar con Módulo 2**: Cuando esté listo
5. **Agregar autenticación**: Cuando Módulo 4 esté listo

## 📞 Soporte

Si tienes problemas:
1. Revisa [README.md](./packages/modulo1-transacciones/README.md)
2. Revisa [INTEGRACION.md](./packages/modulo1-transacciones/INTEGRACION.md)
3. Revisa [SETUP.md](./packages/modulo1-transacciones/SETUP.md)

---

**¡Listo para desarrollar! 🚀**
