const express = require("express");
const router = express.Router();
const controlador = require("../controllers/clienteController");

router.get("/", controlador.obtenerClientes);
router.post("/", controlador.crearCliente);
router.get("/:id", controlador.obtenerClientePorId);
router.put("/:id", controlador.actualizarCliente);
router.delete("/:id", controlador.eliminarCliente);

module.exports = router;