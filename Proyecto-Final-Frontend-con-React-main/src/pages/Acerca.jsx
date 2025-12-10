
// Objetivo: Página estática con misión, visión, valores y prácticas.



import React from "react";
import "../styles/Acerca.css";

function Acerca() {
  // [Proceso] Render estático con secciones informativas.
  return (
    <div className="page acerca">
      <h1>Acerca de Nosotros</h1>

      <h3>Misión</h3>
      <p>
        Promover el bienestar integral de las personas colaboradoras mediante
        mediciones periódicas, escucha activa y acciones de mejora continua
        que fortalezcan la salud emocional, la claridad de objetivos y la
        colaboración entre equipos.
      </p>

      <h3>Visión</h3>
      <p>
        Ser una organización referente en cultura saludable y alto rendimiento,
        donde cada equipo trabaja con foco, autonomía y confianza; y donde las
        decisiones se basan en datos claros que impulsan mejoras sostenibles.
      </p>

      <h3>Valores</h3>
      <ul>
        <li><strong>Respeto:</strong> tratamos a las personas con empatía y apertura.</li>
        <li><strong>Transparencia:</strong> compartimos información clara y útil.</li>
        <li><strong>Colaboración:</strong> trabajamos en red, sumando perspectivas.</li>
        <li><strong>Mejora continua:</strong> iteramos, aprendemos y elevamos el estándar.</li>
        <li><strong>Confidencialidad:</strong> protegemos la privacidad de las respuestas.</li>
        <li><strong>Responsabilidad:</strong> convertimos los datos en acciones concretas.</li>
      </ul>

      <h3>Compromisos</h3>
      <ul>
        <li>Escuchar con frecuencia y actuar con rapidez.</li>
        <li>Priorizar intervenciones simples con alto impacto.</li>
        <li>Medir resultados y retroalimentar a los equipos.</li>
        <li>Reconocer y escalar buenas prácticas.</li>
      </ul>

      <h3>¿Cómo lo hacemos?</h3>
      <ul>
        <li>Encuestas breves y anónimas orientadas a bienestar.</li>
        <li>Indicadores y reportes por área para decisiones informadas.</li>
        <li>Recomendaciones prácticas basadas en los resultados.</li>
        <li>Canales de contacto para soporte y acompañamiento.</li>
      </ul>

      <p style={{ marginTop: 10 }}>
        Creemos que un entorno sano se construye día a día. Tu participación
        y tu voz son clave para lograrlo.
      </p>
    </div>
  );
}

export default Acerca;



