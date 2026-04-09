import React from 'react';
import './AlertasPresupuesto.css';

function AlertasPresupuesto({ alertas }) {
  if (!alertas.length) {
    return <div className="sin-datos">No hay alertas por el momento.</div>;
  }

  return (
    <div className="alertas-lista">
      {alertas.map((alerta) => (
        <div key={alerta.categoria_id} className="alerta-card">
          <strong>{alerta.categoria_nombre}</strong>
          <p>{alerta.mensaje}</p>
          <div className="alerta-detalle">
            <span>Presupuesto: ${alerta.monto_presupuesto.toFixed(2)}</span>
            <span>Gasto actual: ${alerta.gasto_actual.toFixed(2)}</span>
            <span>{alerta.porcentaje_usado}% usado</span>
          </div>
          <div className={`alerta-estado alerta-${alerta.estado.toLowerCase()}`}>
            {alerta.estado}
          </div>
        </div>
      ))}
    </div>
  );
}

export default AlertasPresupuesto;
