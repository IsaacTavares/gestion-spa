const Cliente = require("../models/Cliente");

// obtener todos los clientes o buscar por nombre.
const obtenerClientes = async (req, res) => {
    try {

        // obtener el nombre enviado mediante los parámetros de consulta.
        const { buscar } = req.query;

        // inicializar un filtro vacío para consultar todos los clientes.
        let filtro = {};

        // aplicar el filtro cuando se recibe un nombre para realizar la búsqueda.
        if (buscar) {
            filtro.nombre = {
                $regex: buscar,
                $options: "i"
            };
        }

        // consultar los clientes aplicando el filtro correspondiente y ordenarlos por nombre.
        const clientes = await Cliente.find(filtro)
            .sort({ nombre: 1 });

        // enviar la respuesta con el total de clientes y los datos obtenidos.
        res.status(200).json({
            mensaje: "Clientes consultados correctamente.",
            total: clientes.length,
            datos: clientes
        });

    } catch (error) {

        // enviar un error del servidor si ocurre algún problema durante la consulta.
        res.status(500).json({
            mensaje: "Error al consultar los clientes.",
            error: error.message
        });

    }
};

// obtener un cliente específico mediante su identificador.
const obtenerClientePorId = async (req, res) => {
    try {

        // obtener el identificador del cliente enviado en los parámetros de la ruta.
        const { id } = req.params;

        // buscar el cliente en la base de datos mediante su identificador.
        const cliente = await Cliente.findById(id);

        // verificar si el cliente existe en la base de datos.
        if (!cliente) {
            return res.status(404).json({
                mensaje: "No se encontró el cliente."
            });
        }

        // enviar la respuesta con los datos del cliente encontrado.
        res.status(200).json({
            mensaje: "Cliente consultado correctamente.",
            datos: cliente
        });

    } catch (error) {

        // enviar un error del servidor si ocurre algún problema durante la consulta.
        res.status(500).json({
            mensaje: "Error al consultar el cliente.",
            error: error.message
        });

    }
};


// exportar las funciones para utilizarlas desde otros archivos.
module.exports = {
    obtenerClientes,
    obtenerClientePorId
};