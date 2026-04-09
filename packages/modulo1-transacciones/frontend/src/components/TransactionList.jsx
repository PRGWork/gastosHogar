import React from 'react';
import './TransactionList.css';

function TransactionList({ transacciones, loading }) {
  if (loading) {
    return <div className="transaction-message">Cargando transacciones...</div>;
  }

  if (!transacciones.length) {
    return <div className="transaction-message">No hay transacciones que mostrar.</div>;
  }

  return (
    <div className="transaction-list">
      <table>
        <thead>
          <tr>
            <th>Descripción</th>
            <th>Categoría</th>
            <th>Tipo</th>
            <th>Monto</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {transacciones.map((transaccion) => (
            <tr key={transaccion.id || transaccion._id}>
              <td>{transaccion.descripcion}</td>
              <td>{transaccion.categoria}</td>
              <td className={transaccion.tipo === 'ingreso' ? 'tag ingreso' : 'tag gasto'}>
                {transaccion.tipo}
              </td>
              <td>
                {Math.sign(transaccion.monto) === -1 ? '-' : '+'}
                {Math.abs(transaccion.monto).toFixed(2)} €
              </td>
              <td>{new Date(transaccion.fecha).toLocaleDateString('es-ES')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionList;
