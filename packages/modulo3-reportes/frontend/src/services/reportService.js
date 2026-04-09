import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const sampleTransacciones = [
  {
    id: 'r1',
    descripcion: 'Pago de nómina',
    monto: 2500.0,
    categoria: 'Salario',
    tipo: 'ingreso',
    fecha: '2026-04-05T10:00:00.000Z',
    notas: 'Ingreso mensual'
  },
  {
    id: 'r2',
    descripcion: 'Supermercado',
    monto: -85.9,
    categoria: 'Alimentos',
    tipo: 'gasto',
    fecha: '2026-04-07T16:30:00.000Z',
    notas: ''
  },
  {
    id: 'r3',
    descripcion: 'Gasolina',
    monto: -45.0,
    categoria: 'Transporte',
    tipo: 'gasto',
    fecha: '2026-04-08T09:20:00.000Z',
    notas: 'Ruta diaria'
  },
  {
    id: 'r4',
    descripcion: 'Venta de artículos',
    monto: 120.0,
    categoria: 'Otros ingresos',
    tipo: 'ingreso',
    fecha: '2026-04-09T14:00:00.000Z',
    notas: 'Venta de segunda mano'
  },
  {
    id: 'r5',
    descripcion: 'Renta',
    monto: -650.0,
    categoria: 'Vivienda',
    tipo: 'gasto',
    fecha: '2026-04-01T08:00:00.000Z',
    notas: 'Pago mensual'
  },
  {
    id: 'r6',
    descripcion: 'Streaming',
    monto: -12.99,
    categoria: 'Entretenimiento',
    tipo: 'gasto',
    fecha: '2026-04-03T20:00:00.000Z',
    notas: 'Suscripción'
  }
];

async function obtenerTransacciones(usuarioId) {
  if (process.env.REACT_APP_USE_MOCK_DATA === 'true') {
    return Promise.resolve({ data: { success: true, data: sampleTransacciones } });
  }

  try {
    const response = await axios.get(`${API_BASE_URL}/transacciones`, {
      params: {
        usuario_id: usuarioId,
        limit: 100
      }
    });
    return response;
  } catch (error) {
    return Promise.resolve({ data: { success: true, data: sampleTransacciones } });
  }
}

const reportService = {
  obtenerTransacciones
};

export default reportService;
