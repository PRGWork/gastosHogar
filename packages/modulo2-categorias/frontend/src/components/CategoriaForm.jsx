import React, { useEffect, useState } from 'react';
import categoriaService from '../services/categoriaService';
import './CategoriaForm.css';

function CategoriaForm({ categorias, categoriaSeleccionada, onCategoriaGuardada }) {
  const [nombre, setNombre] = useState('');
  const [icono, setIcono] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (categoriaSeleccionada) {
      setNombre(categoriaSeleccionada.nombre);
      setIcono(categoriaSeleccionada.icono || '');
    }
  }, [categoriaSeleccionada]);

  useEffect(() => {
    if (!categoriaSeleccionada) {
      setNombre('');
      setIcono('');
      setError('');
    }
  }, [categoriaSeleccionada]);

  const resetForm = () => {
    setNombre('');
    setIcono('');
    setError('');
  };

  const manejarSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!nombre.trim()) {
      setError('El nombre de la categoría es obligatorio');
      return;
    }

    try {
      const payload = {
        usuario_id: '1',
        nombre: nombre.trim(),
        icono: icono.trim() || '📌'
      };

      if (categoriaSeleccionada) {
        await categoriaService.actualizarCategoria(categoriaSeleccionada._id, {
          nombre: payload.nombre,
          icono: payload.icono
        });
      } else {
        await categoriaService.crearCategoria(payload);
      }

      resetForm();
      onCategoriaGuardada();
    } catch (err) {
      setError(err.response?.data?.detail || 'Error guardando la categoría');
    }
  };

  return (
    <div className="categoria-form">
      <h3>{categoriaSeleccionada ? 'Editar categoría' : 'Nueva categoría'}</h3>
      {error && <div className="error-mensaje">{error}</div>}
      <form onSubmit={manejarSubmit}>
        <label>
          Nombre
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Comida"
          />
        </label>
        <label>
          Ícono
          <input
            value={icono}
            onChange={(e) => setIcono(e.target.value)}
            placeholder="Ej. 🍔"
          />
        </label>
        <button className="btn-primario" type="submit">
          {categoriaSeleccionada ? 'Actualizar categoría' : 'Crear categoría'}
        </button>
      </form>
    </div>
  );
}

export default CategoriaForm;
