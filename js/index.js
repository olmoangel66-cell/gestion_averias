console.log("INDEX.JS CARGADO");

const API_URL = "https://gestion-averias-api.onrender.com";

const contenedorFabricas =
    document.getElementById("contenedor-fabricas");

const contenedorMaquinas =
    document.getElementById("contenedor-maquinas");

const inputCodigo =
    document.getElementById("codigoHMI");

const inputMensaje =
    document.getElementById("mensajeHMI");

let fabricaSeleccionada = null;
let maquinaSeleccionada = null;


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

            tarjeta.addEventListener("click", () => {

                fabricaSeleccionada = fabrica;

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

                cargarMaquinas(fabrica._id);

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

        const maquinas = await response.json();

        contenedorMaquinas.replaceChildren();

        maquinas.forEach(maquina => {

            const tarjeta = document.createElement("button");

            tarjeta.type = "button";
            tarjeta.className = "select-card";
            tarjeta.textContent = maquina.name;

            tarjeta.addEventListener("click", () => {

                maquinaSeleccionada = maquina;

                contenedorMaquinas
                    .querySelectorAll(".select-card")
                    .forEach(card =>
                        card.classList.remove("selected")
                    );

                tarjeta.classList.add("selected");

                inputCodigo.value = "";
                inputMensaje.value = "";

                console.log(
                    "Máquina seleccionada:",
                    maquina.name,
                    maquina._id
                );

            });

            contenedorMaquinas.appendChild(tarjeta);

        });

        if (maquinas.length === 0) {
            contenedorMaquinas.textContent =
                "No hay máquinas en esta fábrica.";
        }

    } catch (error) {

        console.error("Error cargando máquinas:", error);

        contenedorMaquinas.textContent =
            "No se pudieron cargar las máquinas.";

    }

}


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