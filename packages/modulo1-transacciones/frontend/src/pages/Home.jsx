import React from 'react';
import './Home.css';

function Home() {
  return (
    <div className="home-page">
      <section className="welcome-card">
        <h2>Bienvenido a la app unificada</h2>
        <p>
          Aquí puedes navegar entre todos los módulos del sistema: transacciones,
          categorías, reportes y usuarios.
        </p>
      </section>

      <section className="home-grid">
        <article className="home-card">
          <h3>Transacciones</h3>
          <p>Administra tus ingresos y gastos, crea transacciones y visualiza tu historial.</p>
        </article>
        <article className="home-card">
          <h3>Categorías</h3>
          <p>Gestiona categorías, define presupuestos y revisa alertas de gasto.</p>
        </article>
        <article className="home-card">
          <h3>Reportes</h3>
          <p>Visualiza gráficos y métricas para entender tus finanzas.</p>
        </article>
        <article className="home-card">
          <h3>Usuarios</h3>
          <p>Accede al módulo de usuarios para manejar autenticación y grupos.</p>
        </article>
      </section>
    </div>
  );
}

export default Home;
