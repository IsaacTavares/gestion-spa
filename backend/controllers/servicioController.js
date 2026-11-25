const Servicio = require("../models/Servicio");

// obtener todos los servicios o aplicar filtros.
const obtenerServicios = async (req, res) => {
    try {

        // obtener los parámetros de búsqueda y disponibilidad.
        const { buscar, disponible } = req.query;

        // inicializar un filtro vacío para consultar todos los servicios.
        let filtro = {};

        // buscar servicios por nombre cuando se recibe un parámetro de búsqueda.
        if (buscar) {
            filtro.nombre = {
                $regex: buscar,
                $options: "i"
            };
        }

        // filtrar los servicios según su disponibilidad.
        if (disponible !== undefined) {
            filtro.disponible = disponible === "true";
        }

        // consultar los servicios aplicando los filtros correspondientes y ordenarlos por nombre.
        const servicios = await Servicio.find(filtro)
            .sort({ nombre: 1 });

        // enviar la respuesta con el total de servicios y los datos obtenidos.
        res.status(200).json({
            mensaje: "Servicios consultados correctamente.",
            total: servicios.length,
            datos: servicios
        });

    } catch (error) {

        // enviar un error del servidor si ocurre algún problema durante la consulta.
        res.status(500).json({
            mensaje: "Error al consultar los servicios.",
            error: error.message
        });

    }
};


// obtener un servicio específico mediante su identificador.
const obtenerServicioPorId = async (req, res) => {
    try {

        // obtener el identificador del servicio enviado en los parámetros de la ruta.
        const { id } = req.params;

        // buscar el servicio en la base de datos mediante su identificador.
        const servicio = await Servicio.findById(id);

        // verificar si el servicio existe en la base de datos.
        if (!servicio) {
            return res.status(404).json({
                mensaje: "No se encontró el servicio."
            });
        }

        // enviar la respuesta con los datos del servicio encontrado.
        res.status(200).json({
            mensaje: "Servicio consultado correctamente.",
            datos: servicio
        });

    } catch (error) {

        // enviar un error del servidor si ocurre algún problema durante la consulta.
        res.status(500).json({
            mensaje: "Error al consultar el servicio.",
            error: error.message
        });

    }
};


// exportar las funciones para utilizarlas desde otros archivos.
module.exports = {
    obtenerServicios,
    obtenerServicioPorId
};