import React, { useState } from 'react';
import transaccionService from '../services/transaccionService';
import './FormularioTransaccion.css';

function FormularioTransaccion({ onTransaccionCreada, categorias, usuarioId }) {
  const [formData, setFormData] = useState({
    descripcion: '',
    monto: '',
    categoria_id: '',
    tipo: 'gasto',
    notas: ''
  });
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleCambio = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEnvio = async (e) => {
    e.preventDefault();
    
    if (!formData.descripcion || !formData.monto || !formData.categoria_id) {
      setError('Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setCargando(true);
      setError('');
      setExito('');
      
      await transaccionService.crearTransaccion({
        ...formData,
        usuario_id: usuarioId,
        monto: parseFloat(formData.monto)
      });

      setFormData({
        descripcion: '',
        monto: '',
        categoria_id: '',
        tipo: 'gasto',
        notas: ''
      });

      setExito('✅ Transacción creada exitosamente');
      setTimeout(() => setExito(''), 3000);
      onTransaccionCreada();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la transacción');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleEnvio} className="formulario-transaccion">
      <h2>Nueva Transacción</h2>

      {error && <div className="mensaje error-mensaje">{error}</div>}
      {exito && <div className="mensaje exito-mensaje">{exito}</div>}

      <div className="form-grupo">
        <label htmlFor="descripcion">Descripción *</label>
        <input
          id="descripcion"
          type="text"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleCambio}
          placeholder="Ej: Compra en supermercado"
          required
        />
      </div>

      <div className="form-grupo">
        <label htmlFor="monto">Monto *</label>
        <input
          id="monto"
          type="number"
          name="monto"
          value={formData.monto}
          onChange={handleCambio}
          placeholder="0.00"
          step="0.01"
          min="0"
          required
        />
      </div>

      <div className="form-grupo">
        <label htmlFor="categoria_id">Categoría *</label>
        <select
          id="categoria_id"
          name="categoria_id"
          value={formData.categoria_id}
          onChange={handleCambio}
          required
        >
          <option value="">Selecciona una categoría</option>
          {categorias.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
          ))}
        </select>
      </div>

      <div className="form-grupo">
        <label htmlFor="tipo">Tipo</label>
        <select
          id="tipo"
          name="tipo"
          value={formData.tipo}
          onChange={handleCambio}
        >
          <option value="gasto">Gasto</option>
          <option value="ingreso">Ingreso</option>
        </select>
      </div>

      <div className="form-grupo">
        <label htmlFor="notas">Notas</label>
        <textarea
          id="notas"
          name="notas"
          value={formData.notas}
          onChange={handleCambio}
          placeholder="Notas adicionales (opcional)"
          rows="3"
        />
      </div>

      <button type="submit" disabled={cargando}>
        {cargando ? 'Guardando...' : 'Guardar Transacción'}
      </button>
    </form>
  );
}

export default FormularioTransaccion;
