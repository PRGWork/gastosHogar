# Integración de Módulo 4 con Otros Módulos

## Overview

El **Módulo 4 (Usuarios y Autenticación)** actúa como base para toda la aplicación. Todos los demás módulos dependen de su autenticación y gestión de usuarios.

## Diagrama de Integración

```
┌─────────────────────────────────────────────────────┐
│  Módulo 4: Usuarios y Autenticación (AUTH)         │
│  - Login/Register                                   │
│  - JWT Tokens                                       │
│  - Gestión de Grupos                               │
│  - Roles y Permisos                                │
└──────────────────────┬──────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
        ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Módulo 1     │ │ Módulo 2     │ │ Módulo 3     │
│ Transacciones│ │ Categorías   │ │ Reportes     │
│ (Gastos)     │ │ Presupuestos │ │ Análisis     │
└──────────────┘ └──────────────┘ └──────────────┘
```

## Compartir Token JWT

Para que el frontend acceda a otros módulos autenticado:

```javascript
// En AuthContext
const token = localStorage.getItem('access_token');

// En servicios de otros módulos
const headers = {
  'Authorization': `Bearer ${token}`
};

axios.get('http://localhost:5001/api/transacciones', { headers });
```

## Compartir Grupo ID

Los módulos necesitan saber en qué grupo el usuario trabaja:

```javascript
// En AuthContext
const [grupoActual, setGrupoActual] = useState(
  localStorage.getItem('grupo_id')
);

// Pasar como parámetro a otros módulos
const transacciones = await api.get(
  `/api/transacciones?grupo_id=${grupoActual}`
);
```

## API de Otros Módulos esperado

### Módulo 1: Transacciones
```javascript
GET    /api/transacciones?grupo_id=xxx
POST   /api/transacciones
PUT    /api/transacciones/{id}
DELETE /api/transacciones/{id}
```

Requiere headers:
```javascript
{
  "Authorization": "Bearer {token}",
  "X-Grupo-ID": "grupo-id"
}
```

### Módulo 2: Categorías
```javascript
GET    /api/categorias?grupo_id=xxx
POST   /api/categorias
PUT    /api/presupuestos/{categoria_id}
```

### Módulo 3: Reportes
```javascript
GET /api/reportes/mensual?grupo_id=xxx
GET /api/reportes/por-categoria?grupo_id=xxx
GET /api/reportes/comparativas?grupo_id=xxx
```

## Flujo de Autenticación

```
┌────────────────────────────────────────────────────┐
│ 1. Usuario accede a http://localhost:3001 (Puerta) │
└─────────────────────┬──────────────────────────────┘
                      │
                      ▼
         ┌────────────────────────┐
         │ ¿Autenticado?          │
         └─┬──────────────────┬───┘
           │                  │
         SÍ│                  │NO
           │                  │
           ▼                  ▼
      ┌─────────┐    ┌──────────────┐
      │ Dashboard    │ Login/Register│
      │ Módulo 4     │ (Módulo 4)    │
      └────┬────┘    └──────┬───────┘
           │                 │
           └─────────┬───────┘
                     │
                     ▼
         ┌──────────────────────┐
         │ Obtener Token JWT    │
         │ (Auth: Bearer Token) │
         └────────┬─────────────┘
                  │
                  ▼
     ┌────────────────────────────┐
     │ Guardar en localStorage:   │
     │ - access_token             │
     │ - refresh_token            │
     │ - grupo_id                 │
     └────────┬───────────────────┘
              │
              ▼
    ┌─────────────────────────┐
    │ Acceso a otros módulos  │
    │ con token en headers    │
    └─────────────────────────┘
```

## Validación de Permisos en Backend

Cuando otro módulo recibe una solicitud con token:

```python
# En cualquier módulo
from jose import jwt
from app.config import settings

def verificar_permiso(token: str, grupo_id: str):
    # 1. Validar JWT contra Module 4
    payload = jwt.decode(token, settings.jwt_secret_key)
    usuario_id = payload.get("sub")
    
    # 2. Consultar MongoDB para verificar grupo
    usuario = usuarios_col.find_one({"_id": ObjectId(usuario_id)})
    
    # 3. Verificar que el usuario pertenece al grupo
    invitacion = invitaciones_col.find_one({
        "email": usuario["email"],
        "grupo_id": grupo_id,
        "estado": "aceptada"
    })
    
    if not invitacion:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    return usuario_id, invitacion
```

## Configuración Mínima para Otros Módulos

### Backend (FastAPI)
```python
from fastapi.security import HTTPBearer
from jose import jwt
from app.config import settings

security = HTTPBearer()

async def verificar_token(credentials: HTTPAuthCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, 
                           algorithms=[settings.jwt_algorithm])
        usuario_id = payload.get("sub")
        return usuario_id
    except:
        raise HTTPException(status_code=401, detail="Token inválido")

# En tu ruta
@app.get("/api/transacciones")
async def listar_transacciones(
    grupo_id: str,
    usuario_id: str = Depends(verificar_token)
):
    # Usar usuario_id y grupo_id
    ...
```

### Frontend (React)
```javascript
// compartir-contexto.js
import { useAuth } from '../modulo4-usuarios/context/AuthContext';

export const useGrupo = () => {
  const { token, usuario } = useAuth();
  const grupoId = localStorage.getItem('grupo_id');
  
  return { token, usuario, grupoId };
};

// En componentes de otros módulos
const TransaccionesPage = () => {
  const { token, grupoId } = useGrupo();
  
  const cargarTransacciones = async () => {
    const response = await fetch(
      `http://localhost:5001/api/transacciones?grupo_id=${grupoId}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    // ...
  };
};
```

## Variables Compartidas

| Variable | Origen | Usado en |
|----------|--------|----------|
| `access_token` | Módulo 4 (Auth) | Headers de API |
| `refresh_token` | Módulo 4 (Auth) | Renovación de token |
| `grupo_id` | Módulo 4 (Grupos) | Todos los parámetros |
| `usuario_id` | JWT payload | Auditoría y validación |
| `rol_en_grupo` | Módulo 4 (Users) | Control de permisos |

## Testing de Integración

```bash
# 1. Iniciar Módulo 4
cd packages/modulo4-usuarios
python backend/main.py

# 2. Registrarse y crear grupo
curl -X POST http://localhost:5004/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","nombre":"Test","password":"123456"}'

# 3. Login para obtener token
curl -X POST http://localhost:5004/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# 4. Usar token en otros módulos
curl -X GET http://localhost:5001/api/transacciones?grupo_id=xxx \
  -H "Authorization: Bearer {access_token}"
```

## Manejo de Token Expirado

En cada módulo, agregar interceptor:

```javascript
// axiosInstance.js
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Token expirado
      const refreshToken = localStorage.getItem('refresh_token');
      
      try {
        const response = await fetch(
          'http://localhost:5004/api/auth/refresh',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshToken })
          }
        );
        
        const { access_token } = await response.json();
        localStorage.setItem('access_token', access_token);
        
        // Reintentar solicitud original
        return api(error.config);
      } catch {
        // Redirigir a login de Módulo 4
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

## Punto de Entrada Único

Para una mejor UX, considerar un punto de entrada único:

```
Monorepo raíz:
├── apps/
│   ├── portal/              (Puerta de entrada)
│   │   ├── index.ts
│   │   └── App.jsx
│   ├── modulo4-usuarios/
│   ├── modulo1-transacciones/
│   ├── modulo2-categorias/
│   └── modulo3-reportes/
```

El portal redirige a los módulos según autenticación.
