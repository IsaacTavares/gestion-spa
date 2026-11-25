const API = "/api";

// comprobar la conexión con el servidor.
async function comprobarConexion() {
    try {
        // realizar una solicitud para consultar el estado de la api.
        const respuesta = await fetch(`${API}/estado`);
        const resultado = await respuesta.json();

        // mostrar el mensaje de respuesta en el apartado de estado de conexión.
        document.getElementById("estadoConexion").textContent =
            resultado.mensaje;

    } catch (error) {
        // mostrar un mensaje cuando no sea posible establecer la conexión con el servidor.
        document.getElementById("estadoConexion").textContent =
            "Error de conexión con el servidor.";

        // mostrar el error en la consola del navegador.
        console.error(error);
    }
}

// crear tablas dinámicamente para mostrar los registros consultados.
function crearTabla(contenedorId, encabezados, filas) {
    // obtener el contenedor donde se mostrará la tabla.
    const contenedor = document.getElementById(contenedorId);

    // limpiar el contenido anterior del contenedor.
    contenedor.innerHTML = "";

    // verificar si existen registros para mostrar.
    if (filas.length === 0) {
        contenedor.textContent = "No se encontraron registros.";
        return;
    }

    // crear dinámicamente el elemento de la tabla.
    const tabla = document.createElement("table");
    tabla.className = "data-table";

    // crear la fila correspondiente a los encabezados de la tabla.
    const encabezado = tabla.insertRow();

    // recorrer los encabezados para agregarlos a la tabla.
    encabezados.forEach(texto => {
        const th = document.createElement("th");
        th.textContent = texto;
        encabezado.appendChild(th);
    });

    // recorrer los registros para crear las filas de la tabla.
    filas.forEach(datos => {
        const fila = tabla.insertRow();

        // recorrer los valores de cada registro para agregarlos a sus respectivas celdas.
        datos.forEach(valor => {
            const celda = fila.insertCell();
            celda.textContent = valor ?? "";
        });
    });

    // agregar la tabla completa al contenedor correspondiente.
    contenedor.appendChild(tabla);
}

// consultar los clientes registrados en la base de datos.
async function cargarClientes() {
    // obtener el nombre ingresado en el campo de búsqueda y eliminar espacios innecesarios.
    const buscar = document
        .getElementById("buscarCliente")
        .value.trim();

    // construir la url de consulta dependiendo de si se ingresó un nombre para buscar.
    const url = buscar
        ? `${API}/clientes?buscar=${encodeURIComponent(buscar)}`
        : `${API}/clientes`;

    try {
        // realizar la solicitud para obtener los clientes.
        const respuesta = await fetch(url);
        const resultado = await respuesta.json();

        // mostrar el total de clientes encontrados.
        document.getElementById("totalClientes").textContent =
            resultado.total;

        // transformar los datos de los clientes en filas para mostrarlos en la tabla.
        const filas = resultado.datos.map(cliente => [
            cliente.nombre,
            cliente.telefono,
            cliente.correo,
            new Date(cliente.fechaRegistro).toLocaleString()
        ]);

        // generar la tabla con la información de los clientes.
        crearTabla(
            "listaClientes",
            ["Nombre", "Teléfono", "Correo", "Fecha de registro"],
            filas
        );

    } catch (error) {
        // mostrar el error en la consola si ocurre un problema al consultar los clientes.
        console.error("Error al consultar clientes:", error);
    }
}

// consultar los servicios registrados en la base de datos.
async function cargarServicios() {
    // obtener el nombre ingresado en el campo de búsqueda y eliminar espacios innecesarios.
    const buscar = document
        .getElementById("buscarServicio")
        .value.trim();

    // construir la url de consulta dependiendo de si se ingresó un nombre para buscar.
    const url = buscar
        ? `${API}/servicios?buscar=${encodeURIComponent(buscar)}`
        : `${API}/servicios`;

    try {
        // realizar la solicitud para obtener los servicios.
        const respuesta = await fetch(url);
        const resultado = await respuesta.json();

        // mostrar el total de servicios encontrados.
        document.getElementById("totalServicios").textContent =
            resultado.total;

        // transformar los datos de los servicios en filas para mostrarlos en la tabla.
        const filas = resultado.datos.map(servicio => [
            servicio.nombre,
            servicio.descripcion,
            `$${servicio.precio}`,
            servicio.duracionMinutos,
            servicio.disponible ? "Sí" : "No"
        ]);

        // generar la tabla con la información de los servicios.
        crearTabla(
            "listaServicios",
            ["Servicio", "Descripción", "Precio", "Duración", "Disponible"],
            filas
        );

    } catch (error) {
        // mostrar el error en la consola si ocurre un problema al consultar los servicios.
        console.error("Error al consultar servicios:", error);
    }
}

// consultar las citas registradas en la base de datos.
async function cargarCitas() {
    // obtener el estado seleccionado en el filtro de citas.
    const estado = document
        .getElementById("filtroEstado")
        .value;

    // construir la url de consulta dependiendo de si se seleccionó un estado para filtrar.
    const url = estado
        ? `${API}/citas?estado=${encodeURIComponent(estado)}`
        : `${API}/citas`;

    try {
        // realizar la solicitud para obtener las citas.
        const respuesta = await fetch(url);
        const resultado = await respuesta.json();

        // mostrar el total de citas encontradas.
        document.getElementById("totalCitas").textContent =
            resultado.total;

        // transformar los datos de las citas en filas para mostrarlos en la tabla.
        const filas = resultado.datos.map(cita => [
            cita.clienteId?.nombre || "Cliente no encontrado",
            cita.servicioId?.nombre || "Servicio no encontrado",
            new Date(cita.fechaHora).toLocaleString(),
            cita.estado,
            cita.observaciones
        ]);

        // generar la tabla con la información de las citas.
        crearTabla(
            "listaCitas",
            ["Cliente", "Servicio", "Fecha y hora", "Estado", "Observaciones"],
            filas
        );

    } catch (error) {
        // mostrar el error en la consola si ocurre un problema al consultar las citas.
        console.error("Error al consultar citas:", error);
    }
}

// limpiar el campo de búsqueda de clientes y volver a consultar todos los registros.
function limpiarCliente() {
    document.getElementById("buscarCliente").value = "";
    cargarClientes();
}

// limpiar el campo de búsqueda de servicios y volver a consultar todos los registros.
function limpiarServicio() {
    document.getElementById("buscarServicio").value = "";
    cargarServicios();
}

// ejecutar las consultas iniciales cuando se carga el archivo javascript.
comprobarConexion();
cargarClientes();
cargarServicios();
cargarCitas();