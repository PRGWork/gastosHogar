import React, { useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import reportService from '../services/reportService';
import StatsCards from '../components/StatsCards';
import Filters from '../components/Filters';
import TransactionList from '../components/TransactionList';
import './Modulo3Reportes.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const buildCategoryChart = (transacciones) => {
  const totals = {};
  transacciones.forEach((transaccion) => {
    if (transaccion.tipo === 'gasto') {
      totals[transaccion.categoria] = (totals[transaccion.categoria] || 0) + Math.abs(transaccion.monto);
    }
  });

  return {
    labels: Object.keys(totals),
    datasets: [
      {
        label: 'Gastos por categoría',
        data: Object.values(totals),
        backgroundColor: ['#4f46e5', '#22c55e', '#f97316', '#e11d48', '#0ea5e9', '#a855f7'],
        borderWidth: 0
      }
    ]
  };
};

const buildTypeChart = (transacciones) => {
  const totals = { ingresos: 0, gastos: 0 };
  transacciones.forEach((transaccion) => {
    if (transaccion.tipo === 'ingreso') {
      totals.ingresos += transaccion.monto;
    } else {
      totals.gastos += Math.abs(transaccion.monto);
    }
  });

  return {
    labels: ['Ingresos', 'Gastos'],
    datasets: [
      {
        label: 'Proporción de ingresos y gastos',
        data: [totals.ingresos, totals.gastos],
        backgroundColor: ['#22c55e', '#ef4444'],
        borderWidth: 0
      }
    ]
  };
};

function Modulo3Reportes() {
  const [transacciones, setTransacciones] = useState([]);
  const [tipoFiltro, setTipoFiltro] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const usuarioId = '1';

  useEffect(() => {
    const cargarDatos = async () => {
      setIsLoading(true);
      const respuesta = await reportService.obtenerTransacciones(usuarioId);
      if (respuesta?.data?.success) {
        setTransacciones(respuesta.data.data);
      }
      setIsLoading(false);
    };

    cargarDatos();
  }, []);

  const transaccionesFiltradas = useMemo(() => {
    return transacciones.filter((transaccion) => {
      const coincidenBusquedas = [
        transaccion.descripcion,
        transaccion.categoria,
        transaccion.tipo,
        transaccion.notas
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const coincideTipo = tipoFiltro === 'todos' || transaccion.tipo === tipoFiltro;

      return coincidenBusquedas && coincideTipo;
    });
  }, [transacciones, searchTerm, tipoFiltro]);

  const totals = useMemo(() => {
    const resumen = { ingresos: 0, gastos: 0, balance: 0 };
    transaccionesFiltradas.forEach((transaccion) => {
      if (transaccion.tipo === 'ingreso') {
        resumen.ingresos += transaccion.monto;
      } else {
        resumen.gastos += Math.abs(transaccion.monto);
      }
    });
    resumen.balance = resumen.ingresos - resumen.gastos;
    return resumen;
  }, [transaccionesFiltradas]);

  return (
    <div className="dashboard-page modulo3-reportes">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard de Reportes</h1>
          <p>Visualiza tus gastos, ingresos y patrones de consumo.</p>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-top">
          <StatsCards ingresos={totals.ingresos} gastos={totals.gastos} balance={totals.balance} />
          <Filters
            tipoFiltro={tipoFiltro}
            onTipoFiltroChange={setTipoFiltro}
            searchTerm={searchTerm}
            onSearchTermChange={setSearchTerm}
          />
        </section>

        <section className="dashboard-grid">
          <div className="chart-card">
            <h2>Distribución de Gastos</h2>
            <Doughnut data={buildCategoryChart(transaccionesFiltradas)} />
          </div>

          <div className="chart-card">
            <h2>Ingresos vs Gastos</h2>
            <Bar
              data={buildTypeChart(transaccionesFiltradas)}
              options={{ responsive: true, plugins: { legend: { display: false } } }}
            />
          </div>
        </section>

        <section className="transactions-section">
          <div className="transactions-header">
            <h2>Listado de Transacciones</h2>
            <p>Filtrado: {transaccionesFiltradas.length} transacciones</p>
          </div>
          <TransactionList transacciones={transaccionesFiltradas} loading={isLoading} />
        </section>
      </main>
    </div>
  );
}

export default Modulo3Reportes;
