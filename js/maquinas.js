const API_URL = "https://gestion-averias-api.onrender.com";

// Obtener token de Supabase
async function obtenerToken() {

    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error || !data.session) {
        throw new Error("No hay sesión activa en Supabase");
    }

    return data.session.access_token;
}


// Cargar fábricas desde MongoDB
let fabricaSeleccionada = null;

// Cargar fábricas como tarjetas
async function cargarFabricas() {

    const contenedor =
        document.getElementById("listaFabricasMaquinas");

    contenedor.textContent = "Cargando fábricas...";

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

        contenedor.replaceChildren();

        fabricas.forEach(fabrica => {

            const tarjeta = document.createElement("button");

            tarjeta.type = "button";
            tarjeta.className = "admin-card";
            tarjeta.style.cursor = "pointer";

            const titulo = document.createElement("div");
            titulo.className = "admin-card-title";
            titulo.textContent = fabrica.name;

            tarjeta.appendChild(titulo);

            tarjeta.addEventListener("click", () => {

                fabricaSeleccionada = fabrica._id;

                // Resaltar fábrica seleccionada
                contenedor
                    .querySelectorAll(".admin-card")
                    .forEach(card => {
                        card.style.border = "";
                        card.setAttribute("aria-pressed", "false");
                    });

                tarjeta.style.border = "3px solid #0078d4";
                tarjeta.setAttribute("aria-pressed", "true");

                cargarMaquinas();

            });

            tarjeta.setAttribute("aria-pressed", "false");
            contenedor.appendChild(tarjeta);

        });

        if (fabricas.length === 0) {
            contenedor.textContent = "No hay fábricas disponibles.";
        }

    } catch (error) {

        console.error("Error cargando fábricas:", error);

        contenedor.textContent =
            "No se pudieron cargar las fábricas.";

    }

}

// Cargar máquinas de la fábrica seleccionada
async function cargarMaquinas() {

    const fabricaId = fabricaSeleccionada;

    const lista =
        document.getElementById("listaMaquinas");

    lista.replaceChildren();

    if (!fabricaId) {
        lista.textContent = "Selecciona una fábrica.";
        return;
    }

    lista.textContent = "Cargando máquinas...";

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

        lista.replaceChildren();

        if (maquinas.length === 0) {
            lista.textContent = "No hay máquinas en esta fábrica.";
            return;
        }

        maquinas.forEach(maquina => {

            const tarjeta = document.createElement("div");
            tarjeta.className = "admin-card";

            const titulo = document.createElement("div");
            titulo.className = "admin-card-title";
            titulo.textContent = maquina.name;

            const descripcion = document.createElement("p");
            descripcion.textContent = maquina.description || "";

            const estado = document.createElement("small");
            estado.textContent = `Estado: ${maquina.status || "Sin definir"}`;

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(estado);

            lista.appendChild(tarjeta);

        });

    } catch (error) {

        console.error("Error cargando máquinas:", error);

        lista.textContent =
            "No se pudieron cargar las máquinas.";

    }

}


// Inicializar pantalla
async function iniciarMaquinas() {

    const { data } =
        await window.supabaseClient.auth.getSession();

    if (data.session) {
        await cargarFabricas();
    } else {
        document.getElementById("listaMaquinas").textContent =
            "Inicia sesión para consultar las máquinas.";
    }

}


// Cargar después de iniciar sesión
window.supabaseClient.auth.onAuthStateChange(
    (event) => {

        if (event === "SIGNED_IN") {
            setTimeout(iniciarMaquinas, 0);
        }

    }
);


// Cargar al abrir la página
iniciarMaquinas();