const express = require("express");
const router = express.Router();
const controlador = require("../controllers/servicioController");

router.get("/", controlador.obtenerServicios);
router.post("/", controlador.crearServicio);
router.get("/:id", controlador.obtenerServicioPorId);
router.put("/:id", controlador.actualizarServicio);
router.delete("/:id", controlador.eliminarServicio);

module.exports = router;