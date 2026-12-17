async function iniciarSesion() {

  const email = prompt("Correo de acceso a Averías:");

  if (!email) return;

  const password = prompt("Contraseña:");

  if (!password) return;

  const { data, error } =
    await window.supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    console.error("Error de autenticación:", error.message);
    alert("No se ha podido iniciar sesión");
    return;
  }

  console.log("Sesión iniciada correctamente");

  console.log("Usuario autenticado:", data.user.email);
console.log("Token recibido:", !!data.session?.access_token);

  alert("Acceso correcto a Averías");

}

iniciarSesion();