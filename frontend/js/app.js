const API = "/api";

let moduloActual = "";
let notificacionTemporizador;

// configurar los campos que utiliza cada módulo.
const configuracion = {
    cliente: {
        ruta: "clientes",
        titulo: "cliente",
        campos: [
            {
                nombre: "nombre",
                etiqueta: "Nombre completo",
                tipo: "text",
                requerido: true,
                placeholder: "Nombre del cliente"
            },
            {
                nombre: "telefono",
                etiqueta: "Teléfono (10 dígitos)",
                tipo: "tel",
                requerido: true,
                placeholder: "4491234567",
                max: 10
            },
            {
                nombre: "correo",
                etiqueta: "Correo electrónico",
                tipo: "email",
                requerido: true,
                placeholder: "correo@ejemplo.com"
            }
        ]
    },

    servicio: {
        ruta: "servicios",
        titulo: "servicio",
        campos: [
            {
                nombre: "nombre",
                etiqueta: "Nombre del servicio",
                tipo: "text",
                requerido: true,
                placeholder: "Ej. Masaje relajante"
            },
            {
                nombre: "descripcion",
                etiqueta: "Descripción",
                tipo: "textarea",
                requerido: true,
                placeholder: "Describe el tratamiento"
            },
            {
                nombre: "precio",
                etiqueta: "Precio ($)",
                tipo: "number",
                requerido: true,
                min: 0,
                step: "0.01",
                placeholder: "0.00"
            },
            {
                nombre: "duracionMinutos",
                etiqueta: "Duración (minutos)",
                tipo: "number",
                requerido: true,
                min: 1,
                step: 1,
                placeholder: "60"
            },
            {
                nombre: "disponible",
                etiqueta: "Disponible",
                tipo: "checkbox",
                valorInicial: true
            }
        ]
    },

    cita: {
        ruta: "citas",
        titulo: "cita",
        campos: [
            {
                nombre: "clienteId",
                etiqueta: "Cliente",
                tipo: "select",
                requerido: true,
                opciones: "clientes"
            },
            {
                nombre: "servicioId",
                etiqueta: "Servicio",
                tipo: "select",
                requerido: true,
                opciones: "servicios"
            },
            {
                nombre: "fechaHora",
                etiqueta: "Fecha y hora",
                tipo: "datetime-local",
                requerido: true
            },
            {
                nombre: "estado",
                etiqueta: "Estado",
                tipo: "select-estados",
                requerido: true
            },
            {
                nombre: "observaciones",
                etiqueta: "Observaciones",
                tipo: "textarea",
                requerido: false,
                placeholder: "Información adicional"
            }
        ]
    }
};

// realizar solicitudes a la api.
async function solicitar(url, opciones = {}) {
    const respuesta = await fetch(url, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...(opciones.headers || {})
        }
    });

    const resultado = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        const error = new Error(
            resultado.mensaje || "No fue posible completar la operación."
        );

        error.campo = resultado.campo;
        error.estado = respuesta.status;

        throw error;
    }

    return resultado;
}

// mostrar una notificación temporal.
function mostrarNotificacion(mensaje, tipo = "success") {
    const elemento = document.getElementById("notificacion");

    elemento.textContent = mensaje;
    elemento.className = `notification ${tipo} visible`;

    clearTimeout(notificacionTemporizador);

    notificacionTemporizador = setTimeout(() => {
        elemento.classList.remove("visible");
    }, 4000);
}

// comprobar la conexión con el servidor.
async function comprobarConexion() {
    const estado = document.getElementById("estadoConexion");

    try {
        await solicitar(`${API}/estado`);

        estado.textContent = "Conectado";
        estado.parentElement.classList.add("connected");

    } catch (error) {
        estado.textContent = "Sin conexión con el servidor";
        estado.parentElement.classList.remove("connected");

        console.error(error);
    }
}

// crear una tabla con las acciones de cada registro.
function crearTabla(contenedorId, encabezados, filas, modulo) {
    const contenedor = document.getElementById(contenedorId);

    contenedor.replaceChildren();

    if (!filas.length) {
        const mensaje = document.createElement("p");

        mensaje.className = "empty-message";
        mensaje.textContent = "No se encontraron registros.";

        contenedor.appendChild(mensaje);
        return;
    }

    const tabla = document.createElement("table");
    tabla.className = "data-table";

    const thead = tabla.createTHead();
    const filaEncabezado = thead.insertRow();

    [...encabezados, "Acciones"].forEach(texto => {
        const th = document.createElement("th");

        th.textContent = texto;
        filaEncabezado.appendChild(th);
    });

    const tbody = tabla.createTBody();

    filas.forEach(registro => {
        const fila = tbody.insertRow();

        registro.valores.forEach(valor => {
            const celda = fila.insertCell();

            celda.textContent = valor ?? "";
        });

        const acciones = fila.insertCell();
        acciones.className = "actions-cell";

        const editar = document.createElement("button");

        editar.type = "button";
        editar.className = "btn-action";
        editar.textContent = "Editar";

        editar.addEventListener("click", () => {
            abrirFormulario(modulo, registro.datos);
        });

        const eliminar = document.createElement("button");

        eliminar.type = "button";
        eliminar.className = "btn-action danger";
        eliminar.textContent = "Eliminar";

        eliminar.addEventListener("click", () => {
            eliminarRegistro(modulo, registro.datos._id);
        });

        acciones.append(editar, eliminar);
    });

    contenedor.appendChild(tabla);
}

// consultar los clientes y actualizar su tabla.
async function cargarClientes() {
    try {
        const buscar = document.getElementById("buscarCliente").value.trim();

        const url = buscar
            ? `${API}/clientes?buscar=${encodeURIComponent(buscar)}`
            : `${API}/clientes`;

        const resultado = await solicitar(url);

        document.getElementById("totalClientes").textContent = resultado.total;

        crearTabla(
            "listaClientes",
            ["Nombre", "Teléfono", "Correo", "Fecha de registro"],
            resultado.datos.map(cliente => ({
                datos: cliente,
                valores: [
                    cliente.nombre,
                    cliente.telefono,
                    cliente.correo,
                    cliente.fechaRegistro
                        ? new Date(cliente.fechaRegistro).toLocaleDateString()
                        : "—"
                ]
            })),
            "cliente"
        );

    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

// consultar los servicios y actualizar su tabla.
async function cargarServicios() {
    try {
        const buscar = document.getElementById("buscarServicio").value.trim();

        const url = buscar
            ? `${API}/servicios?buscar=${encodeURIComponent(buscar)}`
            : `${API}/servicios`;

        const resultado = await solicitar(url);

        document.getElementById("totalServicios").textContent = resultado.total;

        crearTabla(
            "listaServicios",
            ["Servicio", "Descripción", "Precio", "Duración", "Disponible"],
            resultado.datos.map(servicio => ({
                datos: servicio,
                valores: [
                    servicio.nombre,
                    servicio.descripcion,
                    `$${Number(servicio.precio).toFixed(2)}`,
                    `${servicio.duracionMinutos} min`,
                    servicio.disponible ? "Sí" : "No"
                ]
            })),
            "servicio"
        );

    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

// consultar las citas y mostrar los datos relacionados.
async function cargarCitas() {
    try {
        const estado = document.getElementById("filtroEstado").value;

        const url = estado
            ? `${API}/citas?estado=${encodeURIComponent(estado)}`
            : `${API}/citas`;

        const resultado = await solicitar(url);

        document.getElementById("totalCitas").textContent = resultado.total;

        crearTabla(
            "listaCitas",
            ["Cliente", "Servicio", "Fecha y hora", "Estado", "Observaciones"],
            resultado.datos.map(cita => ({
                datos: cita,
                valores: [
                    cita.clienteId?.nombre || "Cliente no encontrado",
                    cita.servicioId?.nombre || "Servicio no encontrado",
                    new Date(cita.fechaHora).toLocaleString(),
                    cita.estado,
                    cita.observaciones || "—"
                ]
            })),
            "cita"
        );

    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

// obtener las opciones de clientes o servicios para las citas.
async function obtenerOpciones(tipo) {
    const resultado = await solicitar(`${API}/${tipo}`);

    return resultado.datos;
}

// convertir los datos relacionados de una cita a su identificador.
function obtenerIdRelacionado(valor) {
    if (valor && typeof valor === "object") {
        return valor._id || "";
    }

    return valor || "";
}

// crear los campos del formulario según el módulo.
async function construirCampos(modulo, datos = {}) {
    const contenedor = document.getElementById("camposFormulario");

    contenedor.replaceChildren();

    for (const campo of configuracion[modulo].campos) {
        const grupo = document.createElement("div");

        grupo.className = "form-group";

        const etiqueta = document.createElement("label");

        etiqueta.htmlFor = `campo-${campo.nombre}`;
        etiqueta.textContent = campo.etiqueta;

        grupo.appendChild(etiqueta);

        let entrada;

        if (campo.tipo === "textarea") {
            entrada = document.createElement("textarea");

            entrada.rows = 3;
            entrada.placeholder = campo.placeholder || "";

        } else if (
            campo.tipo === "select" ||
            campo.tipo === "select-estados"
        ) {
            entrada = document.createElement("select");

            const opciones = campo.tipo === "select-estados"
                ? ["Pendiente", "Confirmada", "Completada", "Cancelada"]
                    .map(valor => ({ _id: valor, nombre: valor }))
                : await obtenerOpciones(campo.opciones);

            const inicial = document.createElement("option");

            inicial.value = "";
            inicial.textContent = campo.tipo === "select-estados"
                ? "Selecciona un estado"
                : `Selecciona ${campo.etiqueta.toLowerCase()}`;

            entrada.appendChild(inicial);

            opciones
                .filter(opcion => {
                    return campo.opciones !== "servicios" || opcion.disponible;
                })
                .forEach(opcion => {
                    const option = document.createElement("option");

                    option.value = opcion._id;
                    option.textContent = opcion.nombre;

                    entrada.appendChild(option);
                });

        } else {
            entrada = document.createElement("input");

            entrada.type = campo.tipo;

            if (campo.placeholder) {
                entrada.placeholder = campo.placeholder;
            }

            if (campo.max) {
                entrada.maxLength = campo.max;
                entrada.inputMode = "numeric";
            }

            if (campo.min !== undefined) {
                entrada.min = campo.min;
            }

            if (campo.step) {
                entrada.step = campo.step;
            }
        }

        entrada.id = `campo-${campo.nombre}`;
        entrada.name = campo.nombre;
        entrada.dataset.campo = campo.nombre;

        if (campo.tipo === "checkbox") {
            entrada.checked = datos[campo.nombre] ?? campo.valorInicial;

            grupo.classList.add("checkbox-group");

            etiqueta.htmlFor = entrada.id;

            grupo.append(entrada, etiqueta);

        } else {
            let valor = datos[campo.nombre] ?? "";

            if (campo.nombre === "clienteId" || campo.nombre === "servicioId") {
                valor = obtenerIdRelacionado(valor);
            }

            if (campo.nombre === "fechaHora" && datos.fechaHora) {
                valor = convertirFechaLocal(datos.fechaHora);
            }

            entrada.value = valor;

            grupo.appendChild(entrada);
        }

        const error = document.createElement("small");

        error.className = "field-error";
        error.id = `error-${campo.nombre}`;

        grupo.appendChild(error);

        if (campo.nombre === "telefono") {
            entrada.addEventListener("input", () => {
                entrada.value = entrada.value.replace(/\D/g, "").slice(0, 10);
            });
        }

        entrada.addEventListener("input", () => {
            validarCampo(campo, entrada);
        });

        entrada.addEventListener("change", () => {
            validarCampo(campo, entrada);
        });

        contenedor.appendChild(grupo);
    }
}

// convertir una fecha a la representación local de datetime-local.
function convertirFechaLocal(fecha) {
    const valor = new Date(fecha);

    const ajuste = valor.getTimezoneOffset() * 60000;

    return new Date(valor.getTime() - ajuste)
        .toISOString()
        .slice(0, 16);
}

// mostrar el error individual de un campo.
function mostrarErrorCampo(nombre, mensaje) {
    const entrada = document.getElementById(`campo-${nombre}`);
    const error = document.getElementById(`error-${nombre}`);

    if (!entrada || !error) return;

    error.textContent = mensaje;
    entrada.classList.toggle("input-error", Boolean(mensaje));
}

// validar individualmente cada campo.
function validarCampo(campo, entrada) {
    const valor = campo.tipo === "checkbox"
        ? entrada.checked
        : String(entrada.value || "").trim();

    let mensaje = "";

    if (campo.requerido && !valor) {
        mensaje = `${campo.etiqueta} es obligatorio.`;
    }

    if (
        !mensaje &&
        campo.nombre === "telefono" &&
        !/^[0-9]{10}$/.test(valor)
    ) {
        mensaje = "El teléfono debe contener exactamente 10 dígitos.";
    }

    if (
        !mensaje &&
        campo.nombre === "correo" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)
    ) {
        mensaje = "Ingresa un correo electrónico válido.";
    }

    if (
        !mensaje &&
        campo.nombre === "precio" &&
        (!Number.isFinite(Number(valor)) || Number(valor) < 0)
    ) {
        mensaje = "Ingresa un precio válido mayor o igual a cero.";
    }

    if (
        !mensaje &&
        campo.nombre === "duracionMinutos" &&
        (!Number.isInteger(Number(valor)) || Number(valor) < 1)
    ) {
        mensaje = "La duración debe ser un entero mayor a cero.";
    }

    mostrarErrorCampo(campo.nombre, mensaje);

    return !mensaje;
}

// abrir el formulario para registrar o editar.
async function abrirFormulario(modulo, datos = null) {
    moduloActual = modulo;

    document.getElementById("registroId").value = datos?._id || "";

    document.getElementById("tituloModal").textContent =
        `${datos ? "Editar" : "Nuevo"} ${configuracion[modulo].titulo}`;

    document.getElementById("descripcionModal").textContent = datos
        ? "Modifica los datos y guarda los cambios."
        : "Completa la información solicitada.";

    try {
        await construirCampos(modulo, datos || {});

        const modal = document.getElementById("modalRegistro");

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

// cerrar el formulario y limpiar los datos anteriores.
function cerrarFormulario() {
    const modal = document.getElementById("modalRegistro");

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    document.getElementById("formularioRegistro").reset();

    document.getElementById("camposFormulario").replaceChildren();

    document.getElementById("registroId").value = "";
}

// recopilar y validar los datos del formulario.
function obtenerDatosFormulario() {
    const datos = {};

    let valido = true;

    configuracion[moduloActual].campos.forEach(campo => {
        const entrada = document.getElementById(`campo-${campo.nombre}`);

        if (!validarCampo(campo, entrada)) {
            valido = false;
        }

        datos[campo.nombre] = campo.tipo === "checkbox"
            ? entrada.checked
            : entrada.value.trim();
    });

    if (!valido) {
        throw new Error("Revisa los campos marcados antes de continuar.");
    }

    if (moduloActual === "servicio") {
        datos.precio = Number(datos.precio);
        datos.duracionMinutos = Number(datos.duracionMinutos);
    }

    return datos;
}

// guardar un registro nuevo o actualizar uno existente.
async function guardarRegistro(evento) {
    evento.preventDefault();

    let datos;

    try {
        datos = obtenerDatosFormulario();

    } catch (error) {
        mostrarNotificacion(error.message, "error");
        return;
    }

    const id = document.getElementById("registroId").value;

    const ruta = `${API}/${configuracion[moduloActual].ruta}${id ? `/${id}` : ""}`;

    const metodo = id ? "PUT" : "POST";

    const boton = document.getElementById("btnGuardarRegistro");

    boton.disabled = true;
    boton.textContent = "Guardando...";

    try {
        const resultado = await solicitar(ruta, {
            method: metodo,
            body: JSON.stringify(datos)
        });

        const moduloGuardado = moduloActual;

        cerrarFormulario();

        mostrarNotificacion(resultado.mensaje);

        await actualizarModulo(moduloGuardado);

    } catch (error) {
        if (error.campo) {
            mostrarErrorCampo(error.campo, error.message);
        } else {
            mostrarNotificacion(error.message, "error");
        }

    } finally {
        boton.disabled = false;
        boton.textContent = "Guardar";
    }
}

// eliminar un registro después de solicitar confirmación.
async function eliminarRegistro(modulo, id) {
    const nombre = configuracion[modulo].titulo;

    const confirmar = confirm(
        `¿Deseas eliminar este ${nombre}? Esta acción no se puede deshacer.`
    );

    if (!confirmar) return;

    try {
        const resultado = await solicitar(
            `${API}/${configuracion[modulo].ruta}/${id}`,
            { method: "DELETE" }
        );

        mostrarNotificacion(resultado.mensaje);

        await actualizarModulo(modulo);

    } catch (error) {
        mostrarNotificacion(error.message, "error");
    }
}

// actualizar las tablas y los indicadores del panel.
async function actualizarModulo() {
    await Promise.all([
        cargarClientes(),
        cargarServicios(),
        cargarCitas()
    ]);
}

// limpiar el buscador de clientes.
function limpiarCliente() {
    document.getElementById("buscarCliente").value = "";

    cargarClientes();
}

// limpiar el buscador de servicios.
function limpiarServicio() {
    document.getElementById("buscarServicio").value = "";

    cargarServicios();
}

// registrar los eventos de los botones.

// configurar la búsqueda automática de clientes.
document.getElementById("buscarCliente")
    .addEventListener("input", debounce(cargarClientes));

// configurar la búsqueda automática de servicios.
document.getElementById("buscarServicio")
    .addEventListener("input", debounce(cargarServicios));

// actualizar las citas al cambiar el estado.
document.getElementById("filtroEstado")
    .addEventListener("change", cargarCitas);

document.getElementById("btnNuevoCliente")
    .addEventListener("click", () => abrirFormulario("cliente"));

document.getElementById("btnNuevoServicio")
    .addEventListener("click", () => abrirFormulario("servicio"));

document.getElementById("btnNuevaCita")
    .addEventListener("click", () => abrirFormulario("cita"));

document.getElementById("formularioRegistro")
    .addEventListener("submit", guardarRegistro);

document.getElementById("btnCerrarModal")
    .addEventListener("click", cerrarFormulario);

document.getElementById("btnCancelarModal")
    .addEventListener("click", cerrarFormulario);

document.getElementById("modalRegistro")
    .addEventListener("click", evento => {
        if (evento.target.id === "modalRegistro") {
            cerrarFormulario();
        }
    });

// actualizar el enlace activo del menú lateral.
document.querySelectorAll(".nav-link").forEach(enlace => {
    enlace.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        enlace.classList.add("active");
    });
});

// ejecutar una función después de esperar a que el usuario termine de escribir.
function debounce(funcion, retraso = 350) {
    let temporizador;

    return (...argumentos) => {
        clearTimeout(temporizador);

        temporizador = setTimeout(() => {
            funcion(...argumentos);
        }, retraso);
    };
}

// cargar la información inicial del sistema.
comprobarConexion();
actualizarModulo();