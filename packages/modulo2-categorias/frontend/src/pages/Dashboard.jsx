import React, { useEffect, useState } from 'react';
import CategoriaForm from '../components/CategoriaForm';
import PresupuestoForm from '../components/PresupuestoForm';
import AlertasPresupuesto from '../components/AlertasPresupuesto';
import categoriaService from '../services/categoriaService';
import './Dashboard.css';

function Dashboard() {
  const [categorias, setCategorias] = useState([]);
  const [presupuestos, setPresupuestos] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);
  const usuarioId = '1';

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setCargando(true);
    setError('');

    try {
      const [respCategorias, respPresupuestos, respAlertas] = await Promise.all([
        categoriaService.obtenerCategorias(usuarioId),
        categoriaService.obtenerPresupuestos(usuarioId),
        categoriaService.obtenerAlertas(usuarioId)
      ]);

      setCategorias(respCategorias.data.data || []);
      setPresupuestos(respPresupuestos.data.data || []);
      setAlertas(respAlertas.data.data || []);
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar los datos. Intenta nuevamente.');
    } finally {
      setCargando(false);
    }
  };

  const manejarCategoriaGuardada = async () => {
    setCategoriaSeleccionada(null);
    await cargarDatos();
  };

  const manejarCategoriaEditada = async (categoria) => {
    setCategoriaSeleccionada(categoria);
  };

  const manejarPresupuestoGuardado = async () => {
    await cargarDatos();
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>📁 Categorías y Presupuestos</h1>
        <p>Administra categorías, define límites y recibe alertas de gasto.</p>
      </header>

      <div className="dashboard-grid">
        <section className="panel panel-categorias">
          <h2>Categorías</h2>
          <CategoriaForm
            categorias={categorias}
            categoriaSeleccionada={categoriaSeleccionada}
            onCategoriaGuardada={manejarCategoriaGuardada}
          />

          <div className="tabla-categorias">
            <h3>Listado de Categorías</h3>
            {categorias.length === 0 ? (
              <div className="sin-datos">Aún no hay categorías registradas.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Ícono</th>
                    <th>Nombre</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categorias.map((categoria) => (
                    <tr key={categoria._id}>
                      <td>{categoria.icono || '📌'}</td>
                      <td>{categoria.nombre}</td>
                      <td>
                        <button
                          className="btn-secundario"
                          onClick={() => manejarCategoriaEditada(categoria)}
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="panel panel-presupuestos">
          <h2>Presupuestos por Categoría</h2>
          <PresupuestoForm
            categorias={categorias}
            presupuestos={presupuestos}
            onPresupuestoGuardado={manejarPresupuestoGuardado}
          />

          <div className="tabla-presupuestos">
            <h3>Presupuestos Actuales</h3>
            {presupuestos.length === 0 ? (
              <div className="sin-datos">No hay presupuestos definidos.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Categoría</th>
                    <th>Monto</th>
                    <th>Periodo</th>
                  </tr>
                </thead>
                <tbody>
                  {presupuestos.map((presupuesto) => (
                    <tr key={presupuesto._id}>
                      <td>{presupuesto.categoria_nombre}</td>
                      <td>${presupuesto.monto.toFixed(2)}</td>
                      <td>{presupuesto.periodo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="panel panel-alertas">
          <h2>Alertas de Gasto</h2>
          {error && <div className="error-mensaje">{error}</div>}
          {cargando ? (
            <div className="cargando">Cargando alertas...</div>
          ) : (
            <AlertasPresupuesto alertas={alertas} />
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
