const express = require("express");
const router = express.Router();

const servicioController = require("../controllers/servicioController");

// consultar todos los servicios y aplicar filtros.
router.get("/", servicioController.obtenerServicios);

// consultar un servicio mediante su identificador.
router.get("/:id", servicioController.obtenerServicioPorId);

// exportar el enrutador para utilizarlo desde el archivo principal del servidor.
module.exports = router;