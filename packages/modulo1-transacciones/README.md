# 📦 Módulo 1: Gestión de Transacciones

## Descripción
Módulo **Full-Stack** con arquitectura moderna:
- **Backend**: FastAPI (Python) + MongoDB
- **Frontend**: React 18 + Axios

## 🏗️ Estructura

```
modulo1-transacciones/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   └── transacciones.py      (Endpoints CRUD)
│   │   ├── __init__.py
│   │   ├── config.py                 (Configuración)
│   │   ├── main.py                   (FastAPI app)
│   │   └── schemas.py                (Pydantic schemas)
│   ├── main.py                       (Entry point)
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── FormularioTransaccion.jsx
    │   │   ├── FormularioTransaccion.css
    │   │   ├── ListadoTransacciones.jsx
    │   │   └── ListadoTransacciones.css
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   └── Dashboard.css
    │   ├── services/
    │   │   └── transaccionService.js
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## 🛠️ Tecnologías

### Backend
- **FastAPI** - Framework web moderno y rápido
- **MongoDB** - Base de datos NoSQL
- **Motor** - Driver asíncrono para MongoDB
- **Pydantic** - Validación de datos
- **Uvicorn** - Servidor ASGI

### Frontend
- **React 18** - Librería UI
- **Axios** - Cliente HTTP
- **date-fns** - Utilidades de fecha

## ⚙️ Instalación y Setup

### Backend (Python)

```bash
cd packages/modulo1-transacciones/backend

# 1. Crear entorno virtual
python -m venv venv

# 2. Activar entorno
# En Windows:
venv\Scripts\activate
# En Mac/Linux:
source venv/bin/activate

# 3. Instalar dependencias
pip install -r requirements.txt

# 4. Crear archivo .env (copiar de .env.example)
cp .env.example .env

# 5. Configurar variables en .env
# - DATABASE_URL: URL de MongoDB
# - PORT: Puerto (5001 por defecto)

# 6. Ejecutar servidor
python main.py

# Servidor estará en: http://localhost:5001
# Documentación interactiva: http://localhost:5001/docs
```

### Frontend (React)

```bash
cd packages/modulo1-transacciones/frontend

# 1. Instalar dependencias
npm install

# 2. Crear archivo .env
echo REACT_APP_API_URL=http://localhost:5001/api > .env

# 3. Ejecutar en desarrollo
npm start

# Abrirá en: http://localhost:3000
```

## 📡 API Endpoints

### Transacciones

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/transacciones` | Obtener transacciones (con paginación) |
| GET | `/api/transacciones/{id}` | Obtener una transacción |
| POST | `/api/transacciones` | Crear nueva transacción |
| PUT | `/api/transacciones/{id}` | Actualizar transacción |
| DELETE | `/api/transacciones/{id}` | Eliminar transacción |
| GET | `/api/transacciones/resumen/mensual` | Resumen por tipo |

### Parámetros Query

```
GET /api/transacciones?usuario_id=1&categoria_id=comida&tipo=gasto&skip=0&limit=10
```

### Payload Ejemplo

```json
{
  "descripcion": "Compra en supermercado",
  "monto": 150.50,
  "categoria_id": "comida",
  "usuario_id": "1",
  "tipo": "gasto",
  "notas": "Compra semanal"
}
```

## 📊 Esquema Datos

### Transacción (MongoDB)

```javascript
{
  _id: ObjectId,
  descripcion: String,    // Requerido
  monto: Number,         // Requerido, > 0
  categoria_id: String,  // ID de categoría
  usuario_id: String,    // ID de usuario
  tipo: String,          // "ingreso" | "gasto"
  notas: String,         // Opcional
  fecha: DateTime,       // Automático si no se envía
  estado: String,        // "completado"
  created_at: DateTime,
  updated_at: DateTime
}
```

## ✅ Características Implementadas

✅ CRUD completo de transacciones  
✅ Paginación de resultados  
✅ Filtros por usuario, categoría y tipo  
✅ Validación con Pydantic  
✅ Dashboard responsivo  
✅ Formulario con validación  
✅ Tabla interactiva  
✅ Resumen de transacciones  
✅ Documentación automática (Swagger): `/docs`  
✅ CORS configurado  

## 🔌 Uso Rápido

### Terminal 1: Backend
```bash
cd packages/modulo1-transacciones/backend
source venv/bin/activate  # o venv\Scripts\activate en Windows
python main.py
```

### Terminal 2: Frontend
```bash
cd packages/modulo1-transacciones/frontend
npm start
```

Visita `http://localhost:3000` para ver la aplicación.

## 🧪 Testing Manual con CURL

```bash
# Health check
curl http://localhost:5001/health

# Crear transacción
curl -X POST http://localhost:5001/api/transacciones \
  -H "Content-Type: application/json" \
  -d '{
    "descripcion": "Test",
    "monto": 100,
    "categoria_id": "comida",
    "usuario_id": "1",
    "tipo": "gasto"
  }'

# Obtener transacciones
curl "http://localhost:5001/api/transacciones?usuario_id=1"

# Resumen
curl "http://localhost:5001/api/transacciones/resumen/mensual?usuario_id=1"
```

## 🔗 Integración con Otros Módulos

### Dependencias entrantes:
- **Módulo 2 (Categorías)** → Para validar categorías
- **Módulo 4 (Usuarios)** → Para autenticación

### Datos que proporciona:
- **Módulo 3 (Reportes)** → Transacciones existentes

Ver [INTEGRACION.md](./INTEGRACION.md) para más detalles.

## 📝 Variables de Entorno

### Backend (.env)
```env
PORT=5001
DEBUG=True
DATABASE_URL=mongodb://localhost:27017
DATABASE_NAME=gestion_hogar
CORS_ORIGINS=http://localhost:3001,http://localhost:3002
JWT_SECRET_KEY=your_secret_key_here
JWT_ALGORITHM=HS256
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5001/api
```

## 🐛 Troubleshooting

### MongoDB no conecta
```bash
# Verificar que MongoDB está corriendo
mongod

# O usar MongoDB Atlas (cloud)
# Cambiar DATABASE_URL en .env
DATABASE_URL=mongodb+srv://user:password@cluster.mongodb.net
```

### Puerto 5001 en uso
```bash
# Cambiar puerto en .env
PORT=5002
```

### CORS error en frontend
- Verificar que `CORS_ORIGINS` en backend incluye la URL del frontend
- Default: `http://localhost:3001` (si frontend está en puerto 3000, cambiar a `3000`)

## 📚 Recursos

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [React Docs](https://react.dev/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [Motor Docs](https://motor.readthedocs.io/)

---

**Última actualización**: Abril 2024
