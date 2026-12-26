console.log("HISTORIAL.JS CARGADO");

const listaAbiertas =
    document.getElementById("listaAveriasAbiertas");

const listaPendientes =
    document.getElementById("listaPendientesInforme");

const listaCerradas =
    document.getElementById("listaAveriasCerradas");


// Formatear fecha y hora
function formatearFecha(fecha) {

    if (!fecha) return "Sin fecha";

    return new Date(fecha).toLocaleString("es-ES");
}


// Calcular tiempo transcurrido
function calcularTiempo(inicio, fin = new Date()) {

    if (!inicio) return "";

    const diferencia =
        new Date(fin) - new Date(inicio);

    const minutos =
        Math.max(0, Math.floor(diferencia / 60000));

    const horas = Math.floor(minutos / 60);
    const restoMinutos = minutos % 60;

    return `${horas} h ${restoMinutos} min`;
}


// Crear tarjeta de avería
function crearTarjetaAveria(averia) {

    const tarjeta = document.createElement("div");
    tarjeta.className = "admin-card";

    const titulo = document.createElement("div");
    titulo.className = "admin-card-title";
    titulo.textContent = averia.maquina || "Máquina sin identificar";

    const codigo = document.createElement("p");
    codigo.textContent =
        `Código HMI: ${averia.codigo_hmi ?? "Sin código"}`;

    const mensaje = document.createElement("p");
    mensaje.textContent =
        averia.mensaje_hmi || "Sin descripción";

    const comentarios = document.createElement("p");
    comentarios.textContent =
        `Comentarios: ${averia.comentarios || "Sin comentarios"}`;

    const apertura = document.createElement("small");
    apertura.textContent =
        `Apertura: ${formatearFecha(averia.fecha_apertura)}`;

    const tiempo = document.createElement("p");

    if (averia.estado === "abierta") {

        tiempo.textContent =
            `Tiempo transcurrido: ${calcularTiempo(
                averia.fecha_apertura
            )}`;

    } else {

        tiempo.textContent =
            `Tiempo de parada: ${calcularTiempo(
                averia.fecha_apertura,
                averia.fecha_cierre
            )}`;

    }

    tarjeta.append(
        titulo,
        codigo,
        mensaje,
        comentarios,
        apertura,
        tiempo
    );

    // Botón únicamente para averías abiertas
    if (averia.estado === "abierta") {

        const botonFinalizar = document.createElement("button");

        botonFinalizar.type = "button";
        botonFinalizar.className = "btn-open";
        botonFinalizar.textContent = "🟢 FINALIZAR AVERÍA";

        botonFinalizar.addEventListener("click", async () => {

            if (botonFinalizar.disabled) return;

            botonFinalizar.disabled = true;

            try {
                await finalizarAveria(averia);
            } finally {
                botonFinalizar.disabled = false;
            }

        });

        tarjeta.appendChild(botonFinalizar);

    }

    return tarjeta;

}

// Finalizar una avería
async function finalizarAveria(averia) {

    if (averia.estado !== "abierta") {
        alert("Esta avería ya no está abierta");
        return;
    }

    // Proponer la hora actual
    const ahora = new Date();

    const fechaLocal =
        new Date(
            ahora.getTime() -
            ahora.getTimezoneOffset() * 60000
        )
        .toISOString()
        .slice(0, 16);

    const fechaIntroducida = prompt(
        "Fecha y hora real de finalización:",
        fechaLocal
    );

    if (!fechaIntroducida) return;

    const fechaCierre = new Date(fechaIntroducida);

    if (Number.isNaN(fechaCierre.getTime())) {
        alert("Fecha no válida");
        return;
    }

    const fechaApertura = new Date(averia.fecha_apertura);

    if (fechaCierre < fechaApertura) {
        alert(
            "La fecha de cierre no puede ser anterior a la apertura"
        );
        return;
    }

    if (fechaCierre > new Date()) {
        alert(
            "La fecha de cierre no puede ser futura"
        );
        return;
    }

    if (!confirm("¿Confirmar finalización de la avería?")) {
        return;
    }

    try {

        const { data, error } =
            await window.supabaseClient
                .from("averias")
                .update({
                    fecha_cierre: fechaCierre.toISOString(),
                    estado: "pendiente_informe"
                })
                .eq("id", averia.id)
                .eq("estado", "abierta")
                .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            alert(
                "La avería ya ha sido finalizada desde otro dispositivo."
            );
            await cargarHistorial();
            return;
        }

        alert("✅ Avería finalizada correctamente");

        await cargarHistorial();

    } catch (error) {

        console.error("Error finalizando avería:", error);

        alert("No se pudo finalizar la avería");

    }

}


// Cargar averías desde Supabase
async function cargarHistorial() {

    listaAbiertas.textContent = "Cargando averías...";
    listaPendientes.textContent = "";
    listaCerradas.textContent = "";

    try {

        const { data, error } =
            await window.supabaseClient
                .from("averias")
                .select("*")
                .order("fecha_apertura", {
                    ascending: false
                });

        if (error) {
            throw error;
        }

        listaAbiertas.replaceChildren();
        listaPendientes.replaceChildren();
        listaCerradas.replaceChildren();

        data.forEach(averia => {

            const tarjeta = crearTarjetaAveria(averia);

            if (averia.estado === "abierta") {

                listaAbiertas.appendChild(tarjeta);

            } else if (
                averia.estado === "pendiente_informe"
            ) {

                listaPendientes.appendChild(tarjeta);

            } else if (
                averia.estado === "cerrada"
            ) {

                listaCerradas.appendChild(tarjeta);

            }

        });

        if (!listaAbiertas.children.length) {
            listaAbiertas.textContent =
                "No hay averías abiertas.";
        }

        if (!listaPendientes.children.length) {
            listaPendientes.textContent =
                "No hay averías pendientes de informe.";
        }

        if (!listaCerradas.children.length) {
            listaCerradas.textContent =
                "No hay averías cerradas.";
        }

    } catch (error) {

        console.error("Error cargando historial:", error);

        listaAbiertas.textContent =
            "No se pudo cargar el historial.";

    }

}


// Inicializar cuando exista sesión
async function iniciarHistorial() {

    const { data } =
        await window.supabaseClient.auth.getSession();

    if (data.session) {
        await cargarHistorial();
    } else {
        listaAbiertas.textContent =
            "Inicia sesión para consultar las averías.";
    }

}


// Actualizar después de iniciar sesión
window.supabaseClient.auth.onAuthStateChange(event => {

    if (event === "SIGNED_IN") {
        setTimeout(iniciarHistorial, 0);
    }

});

iniciarHistorial();