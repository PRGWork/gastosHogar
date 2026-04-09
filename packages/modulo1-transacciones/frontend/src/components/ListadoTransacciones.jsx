import React, { useState, useEffect, useCallback } from 'react';
import transaccionService from '../services/transaccionService';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import './ListadoTransacciones.css';

function ListadoTransacciones({ actualizadores, usuarioId }) {
  const [transacciones, setTransacciones] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [pagina, setPagina] = useState(0);
  const [total, setTotal] = useState(0);
  const ITEMS_POR_PAGINA = 10;

  const cargarTransacciones = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const response = await transaccionService.obtenerTransacciones(
        usuarioId,
        {
          skip: pagina * ITEMS_POR_PAGINA,
          limit: ITEMS_POR_PAGINA
        }
      );
      
      setTransacciones(response.data.data || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (err) {
      setError('Error al cargar transacciones');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [pagina, usuarioId]);

  useEffect(() => {
    cargarTransacciones();
  }, [cargarTransacciones, actualizadores]);

  const manejarEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta transacción?')) {
      try {
        await transaccionService.eliminarTransaccion(id);
        cargarTransacciones();
      } catch (err) {
        setError('Error al eliminar la transacción');
      }
    }
  };

  const totalPaginas = Math.ceil(total / ITEMS_POR_PAGINA);
  const formatearFecha = (fecha) => {
    try {
      return formatDistanceToNow(new Date(fecha), { addSuffix: true, locale: es });
    } catch {
      return new Date(fecha).toLocaleDateString('es-MX');
    }
  };

  return (
    <div className="listado-transacciones">
      <h2>Listado de Transacciones</h2>

      {error && <div className="error-mensaje">{error}</div>}

      {cargando ? (
        <div className="cargando">Cargando...</div>
      ) : transacciones.length === 0 ? (
        <div className="sin-datos">No hay transacciones registradas</div>
      ) : (
        <>
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Descripción</th>
                  <th>Categoría</th>
                  <th>Monto</th>
                  <th>Tipo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {transacciones.map(trans => (
                  <tr key={trans._id}>
                    <td className="fecha">{formatearFecha(trans.fecha)}</td>
                    <td>{trans.descripcion}</td>
                    <td>{trans.categoria_id}</td>
                    <td className={`monto ${trans.tipo}`}>
                      {trans.tipo === 'gasto' ? '-' : '+'} ${trans.monto.toFixed(2)}
                    </td>
                    <td>
                      <span className={`badge ${trans.tipo}`}>
                        {trans.tipo === 'gasto' ? 'Gasto' : 'Ingreso'}
                      </span>
                    </td>
                    <td className="acciones">
                      <button 
                        className="btn-eliminar"
                        onClick={() => manejarEliminar(trans._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPaginas > 1 && (
            <div className="paginacion">
              <button 
                disabled={pagina === 0}
                onClick={() => setPagina(pagina - 1)}
              >
                ← Anterior
              </button>
              <span className="info-pagina">
                Página {pagina + 1} de {totalPaginas}
              </span>
              <button 
                disabled={pagina >= totalPaginas - 1}
                onClick={() => setPagina(pagina + 1)}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ListadoTransacciones;
