import React from 'react';
import './StatsCards.css';

function formatCurrency(value) {
  return value.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR'
  });
}

function StatsCards({ ingresos, gastos, balance }) {
  return (
    <div className="stats-cards">
      <div className="card card-primary">
        <span>Ingresos</span>
        <strong>{formatCurrency(ingresos)}</strong>
      </div>
      <div className="card card-secondary">
        <span>Gastos</span>
        <strong>{formatCurrency(gastos)}</strong>
      </div>
      <div className="card card-tertiary">
        <span>Balance</span>
        <strong>{formatCurrency(balance)}</strong>
      </div>
    </div>
  );
}

export default StatsCards;
