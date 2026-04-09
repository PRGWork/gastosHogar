# Módulo 4: Usuarios y Autenticación

## Descripción
Módulo completo de autenticación, gestión de usuarios y creación de grupos para compartir en la aplicación de Gestión de Gastos del Hogar.

## Características

- ✅ **Autenticación**: Registro y login con JWT
- ✅ **Gestión de Usuarios**: Panel de control de miembros del grupo
- ✅ **Sistema de Invitaciones**: Invitar usuarios con roles específicos
- ✅ **Roles y Permisos**: Admin, Editor, Miembro, Viewer
- ✅ **Gestión de Grupos**: Crear y administrar grupos/familias

## Estructura del Proyecto

```
packages/modulo4-usuarios/
├── backend/
│   ├── app/
│   │   ├── config.py              # Configuración
│   │   ├── main.py                # Aplicación FastAPI
│   │   ├── schemas.py             # Modelos Pydantic
│   │   ├── security.py            # Seguridad y JWT
│   │   └── routers/
│   │       ├── auth.py            # Rutas de autenticación
│   │       ├── usuarios.py        # Rutas de usuarios
│   │       └── grupos.py          # Rutas de grupos
│   ├── main.py                    # Entry point
│   ├── requirements.txt           # Dependencias
│   └── .env.example               # Variables de entorno
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx         # Barra de navegación
│   │   │   └── InvitacionesComponent.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Contexto de autenticación
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── GruposPage.jsx
│   │   │   └── UsuariosPage.jsx
│   │   ├── services/
│   │   │   └── api.js             # Cliente API
│   │   ├── styles/
│   │   │   ├── Global.css
│   │   │   ├── Auth.css
│   │   │   ├── Navbar.css
│   │   │   ├── Usuarios.css
│   │   │   ├── Invitaciones.css
│   │   │   └── Grupos.css
│   │   ├── App.jsx                # Componente principal
│   │   └── index.js               # Entry point
│   └── package.json
└── README.md                       # Este archivo
```

## Instalación y Configuración

### Backend

1. **Crear entorno virtual:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
```

2. **Instalar dependencias:**
```bash
pip install -r requirements.txt
```

3. **Configurar variables de entorno:**
```bash
cp .env.example .env
# Editar .env con tus valores
```

4. **Iniciar MongoDB:**
```bash
# Localmente
mongod

# O usar MongoDB Atlas en la nube
```

5. **Ejecutar servidor:**
```bash
python main.py
```
El servidor estará disponible en `http://localhost:5004`

### Frontend

1. **Instalar dependencias:**
```bash
cd frontend
npm install
```

2. **Configurar API:**
Crear `.env` en la raíz de frontend:
```
REACT_APP_API_URL=http://localhost:5004/api
```

3. **Ejecutar en desarrollo:**
```bash
npm start
```
Abierto en `http://localhost:3004`

## API Endpoints

### Autenticación

#### Registro
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "usuario@example.com",
  "nombre": "Juan Pérez",
  "password": "password123"
}
```

#### Login
```bash
POST /api/auth/login
{
  "email": "usuario@example.com",
  "password": "password123"
}
```

#### Obtener Usuario Actual
```bash
GET /api/auth/me
Authorization: Bearer {token}
```

### Usuarios

#### Listar Usuarios del Grupo
```bash
GET /api/usuarios/?grupo_id=grupo-xxx
```

#### Invitar Usuario
```bash
POST /api/usuarios/invitar
{
  "email": "nuevo@example.com",
  "grupo_id": "grupo-xxx",
  "rol_en_grupo": "miembro"
}
```

#### Obtener Invitaciones Pendientes
```bash
GET /api/usuarios/invitaciones
```

#### Aceptar Invitación
```bash
POST /api/usuarios/invitaciones/{invitacion_id}/aceptar
```

#### Rechazar Invitación
```bash
POST /api/usuarios/invitaciones/{invitacion_id}/rechazar
```

#### Actualizar Rol
```bash
PUT /api/usuarios/rol/{usuario_id}?grupo_id=xxx&nuevo_rol=admin
```

#### Eliminar del Grupo
```bash
DELETE /api/usuarios/{usuario_id}?grupo_id=xxx
```

### Grupos

#### Crear Grupo
```bash
POST /api/grupos/
{
  "nombre": "Mi Grupo",
  "descripcion": "Descripción opcional"
}
```

#### Listar Mis Grupos
```bash
GET /api/grupos/
```

#### Obtener Grupo
```bash
GET /api/grupos/{grupo_id}
```

#### Actualizar Grupo
```bash
PUT /api/grupos/{grupo_id}
{
  "nombre": "Nuevo nombre",
  "descripcion": "Nueva descripción"
}
```

#### Eliminar Grupo
```bash
DELETE /api/grupos/{grupo_id}
```

## Roles y Permisos

| Rol | Permisos |
|-----|----------|
| **Admin** | Control total del grupo, gestión de miembros, ver reportes |
| **Editor** | Crear/editar transacciones, ver reportes, invitar usuarios |
| **Miembro** | Crear/editar sus transacciones, ver reportes del grupo |
| **Viewer** | Solo lectura de reportes y transacciones |

## Seguridad

- ✅ Contraseñas hasheadas con bcrypt
- ✅ JWT para autenticación stateless
- ✅ Validación de entrada con Pydantic
- ✅ CORS configurado
- ✅ Interceptores para manejo de tokens expirados

## Integración con Otros Módulos

Este módulo proporciona:
- **Para Módulo 1 (Transacciones)**: Token de autenticación y ID de usuario
- **Para Módulo 2 (Categorías)**: Información de grupo y permisos
- **Para Módulo 3 (Reportes)**: Validación de acceso por grupo

## Stack Tecnológico

### Backend
- FastAPI 0.104.1
- MongoDB
- Motor (async)
- Python-jose (JWT)
- Passlib (Bcrypt)

### Frontend
- React 18
- Axios
- React Router DOM

## Variables de Entorno

### Backend (.env)
```
JWT_SECRET_KEY=tu-clave-secreta
DATABASE_URL=mongodb://localhost:27017
DATABASE_NAME=gestion_hogar
PORT=5004
DEBUG=True
CORS_ORIGINS=["http://localhost:3004"]
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5004/api
```

## Desarrollo

### Ejecutar ambos servidores

**Terminal 1 (Backend):**
```bash
cd packages/modulo4-usuarios/backend
python main.py
```

**Terminal 2 (Frontend):**
```bash
cd packages/modulo4-usuarios/frontend
npm start
```

## Troubleshooting

### Error de conexión a MongoDB
- Verificar que MongoDB está corriendo
- Revisar DATABASE_URL en .env

### Token expirado en frontend
- El interceptor redirige automáticamente a login
- Implementar refresh token si es necesario

### CORS Error
- Verificar CORS_ORIGINS en config del backend
- Asegurarse que coincida con URL del frontend

## Próximos Pasos

1. Integrar con Módulo 1 para autenticación de transacciones
2. Agregar verificación de email
3. Implementar refresh token automático
4. Agregar restablecimiento de contraseña
5. Sistema de auditoría de cambios

## Contacto y Soporte

Para reportar issues o sugerencias, contactar al equipo de desarrollo.
