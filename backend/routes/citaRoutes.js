const express = require("express");
const router = express.Router();
const controlador = require("../controllers/citaController");

router.get("/", controlador.obtenerCitas);
router.post("/", controlador.crearCita);
router.get("/:id", controlador.obtenerCitaPorId);
router.put("/:id", controlador.actualizarCita);
router.delete("/:id", controlador.eliminarCita);

module.exports = router;