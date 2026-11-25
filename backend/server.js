require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const conectarDB = require("./config/database");

const app = express();

// configurar los middleware para permitir solicitudes de otros orígenes y recibir datos en formato json.
app.use(cors());
app.use(express.json());

// servir los archivos estáticos del frontend.
app.use(express.static(
    path.join(__dirname, "../frontend")
));

// definir una ruta para comprobar el funcionamiento de la api.
app.get("/api/estado", (req, res) => {
    res.status(200).json({
        mensaje: "Conectado"
    });
});

// registrar las rutas correspondientes a los módulos de clientes, servicios y citas.
app.use("/api/clientes", require("./routes/clienteRoutes"));
app.use("/api/servicios", require("./routes/servicioRoutes"));
app.use("/api/citas", require("./routes/citaRoutes"));

// definir el puerto en el que se ejecutará el servidor.
const PORT = process.env.PORT || 3000;

// iniciar la conexión con la base de datos y el servidor.
const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor iniciado en http://localhost:${PORT}`);
    });
};

// ejecutar la función para iniciar el servidor.
iniciarServidor();