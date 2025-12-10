// Objetivo: Página principal con descripción y accesos rápidos.

import React from "react";
import { Link } from "react-router-dom";
import { getSession } from "../services/AuthService";
import "../styles/Home.css";

function Home() {
  // [Proceso] 1) Saber si hay usuario logueado para ajustar el mensaje.
  const sesion = getSession();

  // [Proceso] Render estático con enlaces internos a secciones clave.
  return (
    <div className="page home">
      <h1>Plataforma de Evaluación de Bienestar Laboral</h1>

      <p>
        ¡Bienvenido/a! Esta plataforma fue diseñada para escuchar cómo te sentís en tu
        día a día laboral, detectar oportunidades de mejora y acompañar a cada área con
        acciones simples y medibles. Tus respuestas son confidenciales y se utilizan con
        el único objetivo de construir un entorno de trabajo más sano, claro y colaborativo.
      </p>
      <p>
        Aquí vas a poder completar encuestas cortas, ver recomendaciones prácticas y,
        si sos parte de un equipo de gestión, analizar resultados por área para impulsar
        mejoras continuas. Cada opinión cuenta: lo que medimos, lo mejoramos.
      </p>

      <blockquote className="quote">
        “El bienestar no es un destino, es un hábito compartido todos los días.”
      </blockquote>

      <h3>Accesos rápidos</h3>

      {!sesion && (
        <p className="muted">
          Para usar estas secciones primero iniciá sesión con tu usuario corporativo.
        </p>
      )}

      <ul>
        <li><Link to="/Encuesta">Responder Encuesta</Link></li>
        <li><Link to="/Reportes">Ver Reportes</Link></li>
        <li><Link to="/Recomendaciones">Recomendaciones</Link></li>
        <li><Link to="/CompararAreas">Comparar Áreas</Link></li>
        <li><Link to="/Chat">Chat con especialistas</Link></li>
      </ul>

      <h3>Información general</h3>
      <ul>
        <li>Horario de atención: L–V de 8:00 a 17:00</li>
        <li>Ubicación: Sede Central</li>
        <li>Soporte: bienestar@empresa.com</li>
      </ul>

      <p>
        ¿Primera vez aquí?{" "}
        <Link to="/Register">Creá tu cuenta</Link> o{" "}
        <Link to="/Login">iniciá sesión</Link>.
      </p>
    </div>
  );
}

export default Home;






