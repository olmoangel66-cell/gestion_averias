
console.log("INDEX.JS CARGADO");

const inputCodigo =
    document.getElementById("codigoHMI");

const inputMensaje =
    document.getElementById("mensajeHMI");

const mensajesHMI = {

    "ENV-01": {

        104: "Sensor entrada no detectado",
        105: "Sensor salida no detectado",
        106: "Presión insuficiente"

    },

    "ENV-02": {

        104: "Fallo captador entrada",
        105: "Sensor salida bloqueado"

    },

    "ENV-03": {

        104: "Sensor entrada no detectado",
        105: "Sensor salida no detectado"

    },

    "PAL-01": {

        104: "Palet no detectado",
        105: "Transportador bloqueado",
        106: "Palet mal posicionado"

    },

    "PAL-02": {

        104: "Ausencia de palet",
        105: "Sensor elevador averiado"

    }

};


let maquinaSeleccionada = null;

if (inputCodigo) {

    inputCodigo.addEventListener("input", () => {

        const codigo = inputCodigo.value;

        if (codigo === "") {

            inputMensaje.value = "";

            inputMensaje.classList.remove(
                "hmi-ok",
                "hmi-error"
            );

            return;
        }

        if (!maquinaSeleccionada) {

            inputMensaje.value =
                "Seleccione una máquina";

            inputMensaje.classList.remove(
                "hmi-ok"
            );

            inputMensaje.classList.add(
                "hmi-error"
            );

            return;
        }

        const mensajesMaquina =
            mensajesHMI[maquinaSeleccionada];

        if (
            mensajesMaquina &&
            mensajesMaquina[codigo]
        ) {

            inputMensaje.value =
                mensajesMaquina[codigo];

            inputMensaje.classList.remove(
                "hmi-error"
            );

            inputMensaje.classList.add(
                "hmi-ok"
            );

        } else {

            inputMensaje.value =
                "Código no encontrado";

            inputMensaje.classList.remove(
                "hmi-ok"
            );

            inputMensaje.classList.add(
                "hmi-error"
            );

        }

    });

}

async function cargarMaquinas() {

    const { data, error } =
        await window.supabaseClient
            .from("maquinas")
            .select("*")
            .order("codigo");

    console.log("MAQUINAS DATA:", data);
    console.log("MAQUINAS ERROR:", error);

    if (error) {

        console.error(error);

        return;
    }

    const contenedor =
        document.getElementById(
            "contenedor-maquinas"
        );

    if (!contenedor) return;

    contenedor.innerHTML = "";

    data.forEach(maquina => {

        contenedor.innerHTML += `

            <div
                class="select-card machine-card"
                data-codigo="${maquina.codigo}"
            >

                ${maquina.codigo}

            </div>

        `;

    });

    activarSeleccionMaquinas();

}

function activarSeleccionMaquinas() {

    document
        .querySelectorAll(".machine-card")
        .forEach(card => {

            card.addEventListener("click", () => {

                document
                    .querySelectorAll(".machine-card")
                    .forEach(c =>
                        c.classList.remove(
                            "selected"
                        )
                    );

                card.classList.add(
                    "selected"
                );

                maquinaSeleccionada =
                    card.dataset.codigo;

                console.log(
                    "Máquina seleccionada:",
                    maquinaSeleccionada
                );

            });

        });

}

cargarMaquinas();

const menuButton =
    document.getElementById(
        "menuButton"
    );

const sideMenu =
    document.getElementById(
        "sideMenu"
    );

const overlay =
    document.getElementById(
        "overlay"
    );

if (menuButton) {

    menuButton.addEventListener(
        "click",
        () => {

            sideMenu.classList.add(
                "open"
            );

            overlay.classList.add(
                "show"
            );

        }
    );

}

if (overlay) {

    overlay.addEventListener(
        "click",
        () => {

            sideMenu.classList.remove(
                "open"
            );

            overlay.classList.remove(
                "show"
            );

        }
    );

}