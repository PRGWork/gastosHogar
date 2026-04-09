import React from 'react';
import './Filters.css';

function Filters({ tipoFiltro, onTipoFiltroChange, searchTerm, onSearchTermChange }) {
  return (
    <div className="filters-card">
      <div className="filter-group">
        <label>Buscar</label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          placeholder="Descripción, categoría o notas"
        />
      </div>

      <div className="filter-group">
        <label>Tipo</label>
        <select value={tipoFiltro} onChange={(e) => onTipoFiltroChange(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="ingreso">Ingresos</option>
          <option value="gasto">Gastos</option>
        </select>
      </div>
    </div>
  );
}

export default Filters;
