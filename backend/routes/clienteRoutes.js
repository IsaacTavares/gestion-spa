const express = require("express");
const router = express.Router();

const clienteController = require("../controllers/clienteController");

// consultar todos los clientes y buscar por nombre.
router.get("/", clienteController.obtenerClientes);

// consultar un cliente mediante su identificador.
router.get("/:id", clienteController.obtenerClientePorId);

// exportar el enrutador para utilizarlo desde el archivo principal del servidor.
module.exports = router;