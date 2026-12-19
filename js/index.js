console.log("INDEX.JS CARGADO");

const API_URL = "https://gestion-averias-api.onrender.com";

const contenedorFabricas =
    document.getElementById("contenedor-fabricas");

const contenedorSecciones =
    document.getElementById("contenedor-secciones");

const contenedorMaquinas =
    document.getElementById("contenedor-maquinas");

const inputCodigo =
    document.getElementById("codigoHMI");

const inputMensaje =
    document.getElementById("mensajeHMI");

let fabricaSeleccionada = null;
let seccionSeleccionada = null;
let maquinaSeleccionada = null;

let maquinasFabrica = [];
let relacionesSecciones = [];

// Obtener token de Supabase
async function obtenerToken() {

    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error || !data.session) {
        throw new Error("No hay sesión activa en Supabase");
    }

    return data.session.access_token;
}


// Cargar fábricas
async function cargarFabricas() {

    contenedorFabricas.textContent = "Cargando fábricas...";

    try {

        const token = await obtenerToken();

        const response = await fetch(
            `${API_URL}/api/factories`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const fabricas = await response.json();

        contenedorFabricas.replaceChildren();

        fabricas.forEach(fabrica => {

            const tarjeta = document.createElement("button");

            tarjeta.type = "button";
            tarjeta.className = "select-card";
            tarjeta.textContent = fabrica.name;

            tarjeta.addEventListener("click", async () => {

                fabricaSeleccionada = fabrica;
                seccionSeleccionada = null;
                maquinaSeleccionada = null;

                contenedorFabricas
                    .querySelectorAll(".select-card")
                    .forEach(card =>
                        card.classList.remove("selected")
                    );

                tarjeta.classList.add("selected");

                contenedorMaquinas.textContent =
                    "Cargando máquinas...";

                inputCodigo.value = "";
                inputMensaje.value = "";

                await cargarMaquinas(fabrica._id);
                await cargarSecciones();

            });

            contenedorFabricas.appendChild(tarjeta);

        });

    } catch (error) {

        console.error("Error cargando fábricas:", error);

        contenedorFabricas.textContent =
            "No se pudieron cargar las fábricas.";

    }

}


// Cargar máquinas de una fábrica
async function cargarMaquinas(fabricaId) {

    try {

        const token = await obtenerToken();

        const response = await fetch(
            `${API_URL}/api/machines?factoryId=${encodeURIComponent(fabricaId)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        maquinasFabrica = await response.json();

        mostrarMaquinasFiltradas();

    } catch (error) {

        console.error("Error cargando máquinas:", error);

        contenedorMaquinas.textContent =
            "No se pudieron cargar las máquinas.";

    }

}

//inicio guardar Seccion
// Cargar secciones y relaciones desde Supabase
async function cargarSecciones() {

    contenedorSecciones.textContent = "Cargando secciones...";

    try {

        const [resultadoSecciones, resultadoRelaciones] =
            await Promise.all([

                window.supabaseClient
                    .from("secciones")
                    .select("id, nombre")
                    .eq("activa", true)
                    .order("nombre"),

                window.supabaseClient
                    .from("maquinas_secciones")
                    .select("maquina_mongo_id, seccion_id")

            ]);

        console.log("SECCIONES:", resultadoSecciones);
        console.log("RELACIONES:", resultadoRelaciones);

        if (resultadoSecciones.error) {
            throw resultadoSecciones.error;
        }

        if (resultadoRelaciones.error) {
            throw resultadoRelaciones.error;
        }

        relacionesSecciones = resultadoRelaciones.data;

        contenedorSecciones.replaceChildren();

        // Tarjeta para mostrar todas las máquinas
        crearTarjetaSeccion("Todas", null);

        resultadoSecciones.data.forEach(seccion => {

            crearTarjetaSeccion(
                seccion.nombre,
                seccion.id
            );

        });

    } catch (error) {

        console.error("Error cargando secciones:", error);

        contenedorSecciones.textContent =
            "No se pudieron cargar las secciones.";

    }

}


//Crear tarjeta de sección
function crearTarjetaSeccion(nombre, id) {

    const tarjeta = document.createElement("button");

    tarjeta.type = "button";
    tarjeta.className = "select-card";
    tarjeta.textContent = nombre;

    tarjeta.addEventListener("click", async () => {

        seccionSeleccionada = id;
        maquinaSeleccionada = null;

        inputCodigo.value = "";
        inputMensaje.value = "";

        contenedorSecciones
            .querySelectorAll(".select-card")
            .forEach(card =>
                card.classList.remove("selected")
            );

        tarjeta.classList.add("selected");

        mostrarMaquinasFiltradas();

    });

    contenedorSecciones.appendChild(tarjeta);

}
// fin guardar Seccion

//inicio mostrar maquinas filtradas por seccion
// Mostrar máquinas según la sección seleccionada
function mostrarMaquinasFiltradas() {

    let maquinas = maquinasFabrica;

    if (seccionSeleccionada !== null) {

        const idsMaquinas = relacionesSecciones
            .filter(relacion =>
                relacion.seccion_id === seccionSeleccionada
            )
            .map(relacion =>
                relacion.maquina_mongo_id
            );

        maquinas = maquinasFabrica.filter(maquina =>
            idsMaquinas.includes(maquina._id)
        );

    }

    contenedorMaquinas.replaceChildren();

    if (maquinas.length === 0) {
        contenedorMaquinas.textContent =
            "No hay máquinas en esta sección.";
        return;
    }

    maquinas.forEach(maquina => {

        const tarjeta = document.createElement("button");

        tarjeta.type = "button";
        tarjeta.className = "select-card";
        tarjeta.textContent = maquina.name;

        tarjeta.addEventListener("click", async () => {

            maquinaSeleccionada = maquina;

            contenedorMaquinas
                .querySelectorAll(".select-card")
                .forEach(card =>
                    card.classList.remove("selected")
                );

            tarjeta.classList.add("selected");

            inputCodigo.value = "";
            inputMensaje.value = "";

        });

        contenedorMaquinas.appendChild(tarjeta);

    });

}

//fin mostrar maquinas filtradas por seccion

// Código HMI
inputCodigo.addEventListener("input", () => {

    const codigo = inputCodigo.value.trim();

    inputMensaje.classList.remove("hmi-ok", "hmi-error");

    if (!codigo) {
        inputMensaje.value = "";
        return;
    }

    if (!maquinaSeleccionada) {
        inputMensaje.value = "Seleccione una máquina";
        inputMensaje.classList.add("hmi-error");
        return;
    }

    // Pendiente: consultar mensajes HMI desde Supabase
    inputMensaje.value = "Código HMI pendiente de configurar";

});


// Menú lateral
const menuButton = document.getElementById("menuButton");
const sideMenu = document.getElementById("sideMenu");
const overlay = document.getElementById("overlay");

if (menuButton && sideMenu && overlay) {

    menuButton.addEventListener("click", () => {
        sideMenu.classList.add("open");
        overlay.classList.add("show");
    });

    overlay.addEventListener("click", () => {
        sideMenu.classList.remove("open");
        overlay.classList.remove("show");
    });

}


// Inicializar
async function iniciarNuevaAveria() {

    const { data } =
        await window.supabaseClient.auth.getSession();

    if (data.session) {
        await cargarFabricas();
    } else {
        contenedorFabricas.textContent =
            "Inicia sesión para consultar las fábricas.";
    }

}


// Actualizar después de iniciar sesión
window.supabaseClient.auth.onAuthStateChange(
    (event) => {

        if (event === "SIGNED_IN") {
            setTimeout(iniciarNuevaAveria, 0);
        }

    }
);

iniciarNuevaAveria();