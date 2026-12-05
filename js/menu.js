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