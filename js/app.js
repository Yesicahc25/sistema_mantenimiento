let solicitudes = [];

const formulario = document.getElementById("formulario");
const inputCodigo = document.getElementById("codigo");
const inputNombre = document.getElementById("nombre");
const selectTipo = document.getElementById("tipo");
const inputHoras = document.getElementById("horas");
const inputNivel = document.getElementById("nivel");
const pMensaje = document.getElementById("mensaje");

const selectFiltro = document.getElementById("filtroPrioridad");
const inputBuscarCodigo = document.getElementById("buscarCodigo");
const btnBuscar = document.getElementById("btnBuscar");
const pResultadoBusqueda = document.getElementById("resultadoBusqueda");

const tablaSolicitudes = document.getElementById("cuerpoTabla");
const pListaEquipos = document.getElementById("listaNombres");

const spanTotalSolicitudes = document.getElementById("indTotal");
const spanPrioridadAlta = document.getElementById("indAlta");
const spanTotalHoras = document.getElementById("indHoras");
const spanCostoTotal = document.getElementById("indCosto");
const btnLimpiar = document.getElementById("btnLimpiar");

function mostrarMensaje(texto, tipo) {
    let titulo = "¡Listo!";
    if (tipo === "error") {
        titulo = "Oops...";
    }

    Swal.fire({
        icon: tipo,
        title: titulo,
        text: texto
    });
}

function ocultarMensaje() {
    pMensaje.textContent = "";
    pMensaje.classList.add("oculto");
}

function mostrarResultadoBusqueda(texto) {
    pResultadoBusqueda.textContent = texto;
    pResultadoBusqueda.classList.remove("oculto");
}

function ocultarResultadoBusqueda() {
    pResultadoBusqueda.textContent = "";
    pResultadoBusqueda.classList.add("oculto");
}

function obtenerDatosEquipo(tipoCodigo) {
    if (tipoCodigo === "M01") {
        return { nombreTipo: "Computador de escritorio", tarifa: 30000 };
    } else if (tipoCodigo === "M02") {
        return { nombreTipo: "Computador portátil", tarifa: 35000 };
    } else if (tipoCodigo === "M03") {
        return { nombreTipo: "Impresora", tarifa: 25000 };
    } else if (tipoCodigo === "M04") {
        return { nombreTipo: "Equipo de red", tarifa: 40000 };
    } else if (tipoCodigo === "M05") {
        return { nombreTipo: "Servidor", tarifa: 60000 };
    }
    return null;
}

function determinarPrioridad(nivel) {
    if (nivel === 1 || nivel === 2) {
        return "1/2 - Baja";
    } else if (nivel === 3) {
        return "3 - Media";
    } else {
        return "4/5 - Alta";
    }
}

function obtenerTextoPrioridad(filtro) {
    if (filtro === "baja") {
        return "1/2 - Baja";
    } else if (filtro === "media") {
        return "3 - Media";
    } else if (filtro === "alta") {
        return "4/5 - Alta";
    }
    return null; // "todas"
}

function calcularCosto(horas, tarifa, prioridad) {
    let costoBase = horas * tarifa;
    if (prioridad === "4/5 - Alta") {
        return costoBase * 1.15;
    } else {
        return costoBase;
    }
}

function formatearPrecio(valor) {
    return "$" + Math.round(valor).toLocaleString("es-CO", {
        maximumFractionDigits: 0
    });
}

function registrarSolicitud() {
    let codigo = inputCodigo.value;
    let nombre = inputNombre.value;
    let tipo = selectTipo.value;
    let horas = Number(inputHoras.value);
    let nivel = Number(inputNivel.value);

    if (codigo === "" || nombre === "" || tipo === "" || inputHoras.value === "" || inputNivel.value === "") {
        mostrarMensaje("Complete todos los campos obligatorios.", "error");
        return;
    }

    if (horas <= 0 || horas % 1 !== 0) {
        mostrarMensaje("Ingrese una cantidad de horas válida (entero mayor a 0).", "error");
        return;
    }

    if (nivel < 1 || nivel > 5 || nivel % 1 !== 0) {
        mostrarMensaje("El nivel de afectación debe ser un número entero entre 1 y 5.", "error");
        return;
    }

    let repetida = solicitudes.find(function (solicitud) {
        return solicitud.codigo === codigo;
    });

    if (repetida !== undefined) {
        mostrarMensaje("Ese código ya está registrado.", "error");
        return;
    }

    let datosEquipo = obtenerDatosEquipo(tipo);
    let prioridad = determinarPrioridad(nivel);
    let costoFinal = calcularCosto(horas, datosEquipo.tarifa, prioridad);

    let nuevaSolicitud = {
        codigo: codigo,
        nombre: nombre,
        tipo: datosEquipo.nombreTipo,
        horas: horas,
        nivel: nivel,
        prioridad: prioridad,
        costoFinal: costoFinal
    };

    solicitudes.push(nuevaSolicitud);

    mostrarMensaje("Solicitud registrada con éxito.", "success");
    inputCodigo.value = "";
    inputNombre.value = "";
    selectTipo.value = "";
    inputHoras.value = "";
    inputNivel.value = "";

    mostrarSolicitudes();
    mostrarEquiposYResumen();
}

function mostrarSolicitudes() {
    let filtro = selectFiltro.value;
    let prioridadFiltro = obtenerTextoPrioridad(filtro);

    let filtradas = solicitudes.filter(function (solicitud) {
        if (prioridadFiltro === null) {
            return true;
        } else {
            return solicitud.prioridad === prioridadFiltro;
        }
    });

    let contenidoTabla = "";

    for (let i = 0; i < filtradas.length; i++) {
        let item = filtradas[i];
        let estiloPrioridad = "";

        if (item.prioridad === "4/5 - Alta") {
            estiloPrioridad = 'style="color: rgb(255, 0, 166); font-weight: bold;"';
        }

        contenidoTabla += `
            <tr>
                <td>${item.codigo}</td>
                <td>${item.nombre}</td>
                <td>${item.tipo}</td>
                <td>${item.horas}</td>
                <td ${estiloPrioridad}>${item.prioridad}</td>
                <td>${formatearPrecio(item.costoFinal)}</td>
            </tr>
        `;
    }

    tablaSolicitudes.innerHTML = contenidoTabla;
}

function mostrarEquiposYResumen() {
    let tarjetas = solicitudes.map(function (solicitud) {
        let claseAlta = "";
        if (solicitud.prioridad === "4/5 - Alta") {
            claseAlta = " prioridad-alta";
        }

        return `
            <div class="indicador tarjeta-equipo">
                <span>${solicitud.codigo}</span>
                <strong>${solicitud.nombre}</strong>
                <span class="etiqueta-prioridad${claseAlta}">${solicitud.prioridad}</span>
            </div>
        `;
    });

    if (tarjetas.length > 0) {
        pListaEquipos.innerHTML = tarjetas.join("");
    } else {
        pListaEquipos.innerHTML = "<p>No hay equipos registrados</p>";
    }

    let total = solicitudes.length;
    let alta = 0;
    let horasTotales = 0;
    let costoTotalGeneral = 0;

    for (let i = 0; i < solicitudes.length; i++) {
        if (solicitudes[i].prioridad === "4/5 - Alta") {
            alta++;
        }
        horasTotales += solicitudes[i].horas;
        costoTotalGeneral += solicitudes[i].costoFinal;
    }

    spanTotalSolicitudes.textContent = total;
    spanTotalHoras.textContent = horasTotales;
    spanPrioridadAlta.textContent = alta;
    spanCostoTotal.textContent = formatearPrecio(costoTotalGeneral);
}

function buscarSolicitud() {
    let codigoBuscado = inputBuscarCodigo.value.trim();
    let prioridadFiltro = obtenerTextoPrioridad(selectFiltro.value);

    mostrarSolicitudes();

    if (codigoBuscado === "" && prioridadFiltro === null) {
        mostrarResultadoBusqueda("Ingrese un código o seleccione una prioridad para buscar.");
        return;
    }

    if (codigoBuscado === "") {
        let porPrioridad = solicitudes.filter(function (solicitud) {
            return solicitud.prioridad === prioridadFiltro;
        });

        if (porPrioridad.length > 0) {
            mostrarResultadoBusqueda("Se encontraron " + porPrioridad.length + " solicitud(es) con prioridad " + prioridadFiltro + ".");
        } else {
            mostrarResultadoBusqueda("No hay solicitudes con prioridad " + prioridadFiltro + ".");
        }
        return;
    }

    let encontrada = solicitudes.find(function (solicitud) {
        return solicitud.codigo === codigoBuscado &&
            (prioridadFiltro === null || solicitud.prioridad === prioridadFiltro);
    });

if (encontrada !== undefined) {
    mostrarResultadoBusqueda(
        "Código: " + encontrada.codigo +
        " | Equipo: " + encontrada.nombre +
        " (" + encontrada.tipo + ")" +
        " | Horas: " + encontrada.horas +
        " | Nivel: " + encontrada.nivel +
        " | Prioridad: " + encontrada.prioridad +
        " | Costo: " + formatearPrecio(encontrada.costoFinal)
        );
    } else if (prioridadFiltro !== null) {
        mostrarResultadoBusqueda("No se encontró el código " + codigoBuscado + " con prioridad " + prioridadFiltro + ".");
    } else {
        mostrarResultadoBusqueda("No se encontró ninguna solicitud con el código " + codigoBuscado + ".");
    }
}

function limpiarSolicitudes() {
    solicitudes = [];
    ocultarMensaje();
    ocultarResultadoBusqueda();
    inputBuscarCodigo.value = "";
    selectFiltro.value = "todas";
    mostrarSolicitudes();
    mostrarEquiposYResumen();
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    registrarSolicitud();
});
selectFiltro.addEventListener("change", mostrarSolicitudes);
btnBuscar.addEventListener("click", buscarSolicitud);
btnLimpiar.addEventListener("click", limpiarSolicitudes);
