import { useEffect, useState, useRef } from "react";
import "./App.css";
import fondoFila from './fondo-fila.png';
import notificacion from './notificacion.wav';

function App() {
  const [turnos, setTurnos] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const audioRef = useRef(new Audio(notificacion));
  const prevTurnosRef = useRef([]); // guarda la lista anterior para detectar cambios
  const audioUnlockedRef = useRef(false); // indica si el navegador permitió reproducir audio

  // desbloquear audio con la primera interacción del usuario (usa capture para ejecutarse antes que React)
  useEffect(() => {
    const unlock = () => {
      if (audioUnlockedRef.current) return;
      // reproducir brevemente en mute para desbloquear autoplay
      audioRef.current.muted = true;
      audioRef.current.play()
        .then(() => {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
          audioRef.current.muted = false;
          audioUnlockedRef.current = true;
          window.removeEventListener('click', unlock, true);
        })
        .catch(() => {
          // si falla, no pasa nada; se intentará otra interacción
        });
    };
    window.addEventListener('click', unlock, true);
    return () => window.removeEventListener('click', unlock, true);
  }, []);

  // Función para manejar la selección de un turno  
  const handleSeleccion = (t) => {
    setSeleccionado(t.id);
    // reproducir sonido (reiniciar si ya estaba sonando)
    try {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } catch (e) {
      console.error("No se pudo reproducir el sonido:", e);
    }
  };

  // Función para pedir la lista al backend
  const cargarTurnos = async () => {
    try {
      const res = await fetch("http://SERVIDOR-PC:3001/turnos");
      const data = await res.json();
      setTurnos(data);
    } catch (error) {
      console.error("Error al cargar turnos:", error);
    }
  };

  // Actualizamos la lista cada 2 segundos
  useEffect(() => {
    cargarTurnos();
    const intervalo = setInterval(cargarTurnos, 2000);
    return () => clearInterval(intervalo);
  }, []);

  // cuando cambian los turnos detectamos cuáles pasaron a "atendido" y reproducimos sonido
  useEffect(() => {
    const prev = prevTurnosRef.current;
    if (prev && prev.length > 0) {
      const nuevosAtendidos = turnos.filter((t) => {
        const prevT = prev.find((p) => p.id === t.id);
        return t.estado === "atendido" && (!prevT || prevT.estado !== "atendido");
      });
      if (nuevosAtendidos.length > 0) {
        try {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
          audioRef.current.play();
        } catch (e) {
          console.error("No se pudo reproducir el sonido:", e);
        }
      }
    }
    prevTurnosRef.current = turnos;
  }, [turnos]);

  return (
    <div className="texto"
      style={{
        backgroundImage: `url(${fondoFila})`,
        backgroundSize: "100% 100%",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        width: "100vw",
        height: "100vh",
        margin: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",        // cambiado: columna para apilar h1 y tabla
        alignItems: "center",          // centra horizontalmente
        justifyContent: "flex-start",  // arriba en vez de centrar verticalmente
        paddingTop: 20,                // separación superior
      }}
    >
      <table
        style={{
          margin: "0 auto",
          marginTop: "20vh", // espacio desde el top
          fontSize: 70,
          borderCollapse: "collapse",
          width: "80%",
          backgroundColor: "rgba(255, 255, 255, 0.12)", // semitransparente para ver fondo
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          padding: 16,
          boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
          borderRadius: 12,
        }}
      >
        <thead>
          <tr>
            <th style={{ borderBottom: "3px solid black" }}>Número</th>
            <th style={{ borderBottom: "3px solid black" }}>Tipo de Consulta</th>
            <th style={{ borderBottom: "3px solid black" }}>Caja</th>
          </tr>
        </thead>
        <tbody>
          {turnos
            .filter((t) => t.estado !== "terminado") // 🔹 filtramos los terminados
            .map((t) => (
              <tr
                key={t.id}
                onClick={() => handleSeleccion(t)}
                style={{
                  backgroundColor: t.estado === "atendido" ? "lightgreen" : "transparent",
                  fontWeight: t.estado === "atendido" ? "bold" : "normal",
                }}
              >
                <td style={{ padding: 20, borderBottom: "1px solid gray" }}>{t.numero}</td>
                <td style={{ padding: 20, borderBottom: "1px solid gray" }}>{t.tipo.toUpperCase()}</td>
                <td style={{ padding: 20, borderBottom: "1px solid gray" }}>
                  {t.mostrador ? t.mostrador : "En espera"}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
