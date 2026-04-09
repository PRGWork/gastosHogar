# 🏠 Sistema de Gestión del Hogar

Sistema modular para gestión integral del hogar con 4 módulos independientes trabajando con **Python** y **React**.

## 📐 Arquitectura

```
gestionHogar/
├── packages/
│   ├── modulo1-transacciones/      (Persona 1)
│   │   ├── backend/                (FastAPI + Python)
│   │   └── frontend/               (React)
│   ├── modulo2-categorias/         (Persona 2)
│   ├── modulo3-reportes/           (Persona 3)
│   └── modulo4-usuarios/           (Persona 4)
├── README.md
└── .gitignore
```

## ✅ Módulos

### Módulo 1: Gestión de Transacciones ✅
**Persona 1 - Full Stack (Python + React)**
- Backend: FastAPI + MongoDB
- Frontend: React con Axios
- [Ir al README →](./packages/modulo1-transacciones/README.md)

### Módulo 2: Categorías y Presupuestos ⏳
**Persona 2 - Full Stack (Python + React)**
- Backend: FastAPI
- Frontend: React

### Módulo 3: Reportes y Análisis ✅
**Persona 3 - Full Stack (Python + React)**
- Backend: FastAPI
- Frontend: React

### Módulo 4: Usuarios y Autenticación ⏳
**Persona 4 - Full Stack (Python + React)**
- Backend: FastAPI
- Frontend: React

## 🚀 Quick Start

### Requisitos
- **Python 3.9+**
- **Node.js 18+**
- **npm o yarn**
- **MongoDB** (local o Atlas)

### Ejecutar Módulo 1

**Terminal 1 - Backend:**
```bash
cd packages/modulo1-transacciones/backend

# Crear y activar entorno virtual
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Instalar e iniciar
pip install -r requirements.txt
cp .env.example .env
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd packages/modulo1-transacciones/frontend

npm install
npm start
```

Abre `http://localhost:3000`

Ver [SETUP_GUIA.md](./SETUP_GUIA.md) para instalación detallada.

## 📚 Stack Tecnológico

### Backend (Todos los módulos)
- **FastAPI** - Framework web rápido
- **Python 3.9+**
- **MongoDB** + Motor (async driver)
- **Pydantic** - Validación de datos
- **Uvicorn** - Servidor ASGI

### Frontend (Todos los módulos)
- **React 18**
- **Axios** - Cliente HTTP
- **CSS3** moderno

## 🔄 Integración

```
┌─────────────────────────┐
│  Módulo 4: Usuarios     │
│  (Auth + Permisos)      │
└────────────┬────────────┘
             │
    ┌────────┼────────┐
    │        │        │
    ▼        ▼        ▼
┌────────┐┌────────┐┌────────┐
│Mod 1   ││Mod 2   ││Mod 3   │
│Transac.││Categ. ││Reportes│
└────────┘└────────┘└────────┘
```

### Flujo de Datos
1. **Frontend** → Envía datos a su Backend
2. **Backend** → Valida y persiste en MongoDB
3. **Entre Módulos** → Consultan APIs REST

## 📡 URLs por Módulo

| Módulo | Backend | Frontend | Status |
|--------|---------|----------|--------|
| 1 - Transacciones | 5001 | 3000 | ✅ |
| 2 - Categorías | 5002 | 3001 | ⏳ |
| 3 - Reportes | 5003 | 3002 | ✅ |
| 4 - Usuarios | 5004 | 3003 | ⏳ |

## 📚 Documentación

- [SETUP_GUIA.md](./SETUP_GUIA.md) - Instalación paso a paso
- [Módulo 1 README](./packages/modulo1-transacciones/README.md)
- [Integración entre módulos](./packages/modulo1-transacciones/INTEGRACION.md)

## 👥 Equipo

- **Persona 1**: Módulo 1 - Transacciones ✅
- **Persona 2**: Módulo 2 - Categorías
- **Persona 3**: Módulo 3 - Reportes
- **Persona 4**: Módulo 4 - Usuarios

---

**Última actualización**: Abril 2024
