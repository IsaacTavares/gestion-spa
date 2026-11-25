const express = require("express");
const router = express.Router();

const citaController = require("../controllers/citaController");

// consultar todas las citas y filtrar por estado.
router.get("/", citaController.obtenerCitas);

// consultar una cita mediante su identificador.
router.get("/:id", citaController.obtenerCitaPorId);

// exportar el enrutador para utilizarlo desde el archivo principal del servidor.
module.exports = router;