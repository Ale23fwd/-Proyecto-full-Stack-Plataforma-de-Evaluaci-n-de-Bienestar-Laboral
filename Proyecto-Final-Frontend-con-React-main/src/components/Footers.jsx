

// Objetivo: Pie de página (footer) con enlaces estáticos y año actual.



import React from "react";
import { Link } from "react-router-dom";
import "../styles/Footers.css";

function Footers() {
  // [Proceso] 1) Obtener el año actual para mostrarlo en el footer.
  const year = new Date().getFullYear();

  // [Proceso] 2) Dibujar un <footer> con textos, enlaces internos y datos de contacto.
  return (
    <footer className="footer">
      <h4>Marca Registrada TM {year}</h4>
      <p>Plataforma de Evaluación de Bienestar Laboral</p>

      <h5>Enlaces</h5>
      <ul className="footer-links">
        <li><Link to="/Home">Home</Link></li>
        <li><Link to="/Acerca">Acerca</Link></li>
        <li><Link to="/Contacto">Contacto</Link></li>
      </ul>

      <h5>Redes Sociales</h5>
      <ul className="footer-links">
        <li>Facebook</li>
        <li>Instagram</li>
        <li>TikTok</li>
      </ul>

      <small>Soporte: bienestar@empresa.com</small>
    </footer>
  );
}

export default Footers;




