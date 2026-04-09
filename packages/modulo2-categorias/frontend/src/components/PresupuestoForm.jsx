import React, { useEffect, useMemo, useState } from 'react';
import categoriaService from '../services/categoriaService';
import './PresupuestoForm.css';

function PresupuestoForm({ categorias, presupuestos, onPresupuestoGuardado }) {
  const [categoriaId, setCategoriaId] = useState('');
  const [monto, setMonto] = useState('');
  const [error, setError] = useState('');
  const [existePresupuesto, setExistePresupuesto] = useState(false);

  useEffect(() => {
    if (categorias.length > 0 && !categoriaId) {
      setCategoriaId(categorias[0]._id);
    }
  }, [categorias, categoriaId]);

  const presupuestoActual = useMemo(() => {
    return presupuestos.find((item) => item.categoria_id === categoriaId);
  }, [categoriaId, presupuestos]);

  useEffect(() => {
    if (presupuestoActual) {
      setMonto(presupuestoActual.monto.toString());
      setExistePresupuesto(true);
    } else {
      setMonto('');
      setExistePresupuesto(false);
    }
  }, [presupuestoActual]);

  const manejarSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!categoriaId) {
      setError('Debes seleccionar una categoría');
      return;
    }
    const montoNumerico = parseFloat(monto);
    if (Number.isNaN(montoNumerico) || montoNumerico <= 0) {
      setError('Ingresa un monto válido mayor que cero');
      return;
    }

    try {
      const payload = {
        usuario_id: '1',
        categoria_id: categoriaId,
        monto: montoNumerico,
        periodo: 'mensual'
      };

      if (existePresupuesto) {
        await categoriaService.actualizarPresupuesto(payload);
      } else {
        await categoriaService.crearPresupuesto(payload);
      }

      onPresupuestoGuardado();
    } catch (err) {
      setError(err.response?.data?.detail || 'Error guardando el presupuesto');
      console.error(err);
    }
  };

  return (
    <div className="presupuesto-form">
      <h3>{existePresupuesto ? 'Actualizar presupuesto' : 'Crear presupuesto'}</h3>
      {error && <div className="error-mensaje">{error}</div>}
      <form onSubmit={manejarSubmit}>
        <label>
          Categoría
          <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            {categorias.map((categoria) => (
              <option key={categoria._id} value={categoria._id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Monto mensual
          <input
            type="number"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            placeholder="Ej. 5000"
          />
        </label>
        <button className="btn-primario" type="submit">
          {existePresupuesto ? 'Actualizar presupuesto' : 'Crear presupuesto'}
        </button>
      </form>
    </div>
  );
}

export default PresupuestoForm;
