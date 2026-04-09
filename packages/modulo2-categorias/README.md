# 📦 Módulo 2: Categorías y Presupuestos

## Descripción
Módulo **Full-Stack** para administrar categorías de gasto, establecer presupuestos por categoría y mostrar alertas de límite.

## Estructura

```
modulo2-categorias/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   └── categorias.py
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── main.py
│   │   └── schemas.py
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── AlertasPresupuesto.jsx
    │   │   ├── AlertasPresupuesto.css
    │   │   ├── CategoriaForm.jsx
    │   │   ├── CategoriaForm.css
    │   │   ├── PresupuestoForm.jsx
    │   │   └── PresupuestoForm.css
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   └── Dashboard.css
    │   ├── services/
    │   │   └── categoriaService.js
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## Backend

### Endpoints

- `GET /api/categorias?usuario_id={usuario_id}`
- `POST /api/categorias`
- `PUT /api/categorias/{categoria_id}`
- `GET /api/presupuestos?usuario_id={usuario_id}`
- `POST /api/presupuestos`
- `PUT /api/presupuestos`
- `GET /api/presupuestos/alertas?usuario_id={usuario_id}`

### Configuración

1. Instalar dependencias:

```bash
cd packages/modulo2-categorias/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

2. Crear `.env` a partir de `.env.example`.
3. Ejecutar el servidor:

```bash
python main.py
```

## Frontend

1. Instalar dependencias:

```bash
cd packages/modulo2-categorias/frontend
npm install
```

2. Crear un archivo `.env` con la URL de la API:

```bash
REACT_APP_API_URL=http://localhost:5002/api
```

3. Iniciar la app:

```bash
npm start
```

4. Abrir `http://localhost:3001` (o el puerto que asigne CRA).

## Características implementadas

- CRUD de categorías
- Creación y actualización de presupuestos por categoría
- Validación de montos de presupuesto
- Alertas de gasto cuando el consumo se acerca o supera el límite
- Interfaz React con formularios y listados
