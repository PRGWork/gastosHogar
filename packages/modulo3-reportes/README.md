# Módulo 3: Reportes y Visualización

**Gonzalo**

Este módulo contiene el frontend del dashboard de reportes para gastos domésticos. Incluye gráficas, estadísticas y listado con filtros.

## Contenido

- Interfaz principal de dashboard
- Gráficos de gastos e ingresos
- Estadísticas clave
- Listado de transacciones
- Búsqueda y filtros en el listado

## Stack

- React 18
- Chart.js + react-chartjs-2
- Axios

## Ejecutar

```bash
cd packages/modulo3-reportes/frontend
npm install
npm start
```

Abre `http://localhost:3002` (o el puerto que indique React).

## Notas

- La aplicación utiliza datos de muestra por defecto.
- Si tienes el backend del Módulo 1 levantado, puedes configurar `REACT_APP_API_URL` en un archivo `.env` para usar datos reales.
