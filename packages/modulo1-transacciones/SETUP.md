# Guía de Instalación Rápida

## 🔧 Setup Backend (Python)

```bash
cd packages/modulo1-transacciones/backend

# 1. Crear entorno virtual
python -m venv venv

# 2. Activar (selecciona tu SO)
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# 3. Instalar dependencias
pip install -r requirements.txt

# 4. Configurar entorno
cp .env.example .env

# 5. Iniciar servidor (Puerto 5001)
python main.py
```

## 🎨 Setup Frontend (React)

```bash
cd packages/modulo1-transacciones/frontend

# 1. Instalar dependencias
npm install

# 2. Crear archivo .env
echo REACT_APP_API_URL=http://localhost:5001/api > .env

# 3. Iniciar desarrollo (Puerto 3000)
npm start
```

## ✅ Verificación

- Backend: http://localhost:5001/health → `{"status": "OK", ...}`
- Swagger: http://localhost:5001/docs
- Frontend: http://localhost:3000

## 📦 Requisitos Previos

- Python 3.9+
- Node.js 18+
- MongoDB (local o cloud)

## 🆘 Problemas Comunes

**"Python no encontrado"**
- Instala desde python.org
- Añade a PATH

**"Port already in use"**
- Cambia el puerto en `.env`

**"MongoDB connection refused"**
- Instala mongod o usa MongoDB Atlas

---

Para más información: Ver [README.md](./README.md)
