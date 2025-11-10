const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const FILE = "turnos.json";

// Cargar turnos si existe el archivo
let data = { cp: 0, os: 0, lista: [] };
if (fs.existsSync(FILE)) {
  data = JSON.parse(fs.readFileSync(FILE, "utf8"));
}

function guardar() {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// Generar turno nuevo
app.post("/turnos/:tipo", (req, res) => {
  const tipo = req.params.tipo;
  if (!["cp", "os"].includes(tipo)) {
    return res.status(400).json({ error: "Tipo inválido" });
  }

  data[tipo]++;
  if (data[tipo] > 99) data[tipo] = 1;

  const numero = `${tipo}${String(data[tipo]).padStart(2, "0")}`;
  const turno = { id: data.lista.length + 1, tipo, numero, estado: "pendiente" };
  data.lista.push(turno);
  guardar();

  res.json(turno);
});

// Listar todos los turnos
app.get("/turnos", (req, res) => {
  res.json(data.lista);
});

// Actualizar estado de un turno y asignar mostrador
app.put("/turnos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const turno = data.lista.find(t => t.id === id);
  if (!turno) return res.status(404).json({ error: "Turno no encontrado" });

  turno.estado = req.body.estado || turno.estado;
  turno.mostrador = req.body.mostrador || turno.mostrador; // 👈 nuevo
  guardar();

  res.json(turno);
});

// DELETE turno por id
app.delete("/turnos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = data.lista.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: "Turno no encontrado" });

  data.lista.splice(index, 1); // elimina el turno
  guardar();
  res.json({ mensaje: "Turno eliminado" });
});


const PORT = 3001;
const HOSTNAME = "SERVIDOR-PC";

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor de turnos corriendo en http://${HOSTNAME}:${PORT}`);
});
