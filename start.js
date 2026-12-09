import { exec } from "child_process";
import open from "open";

function startApp() {
    console.log("Iniciando Servidor Backend (Puerto 5000)...");
    const backendProcess = exec("node server/server.js");

    backendProcess.stdout.on("data", (data) => {
        console.log(`[Backend] ${data.trim()}`);
    });
    backendProcess.stderr.on("data", (data) => {
        console.error(`[Backend ERROR] ${data.trim()}`);
    });

    console.log("Iniciando Servidor Frontend Vite (Puerto 5173)...");
    const frontendProcess = exec("npm run dev");

    frontendProcess.stdout.on("data", (data) => {
        console.log(`[Vite] ${data.trim()}`);
    });
    frontendProcess.stderr.on("data", (data) => {
        console.error(`[Vite ERROR] ${data.trim()}`);
    });

    // Espera a que el servidor arranque para abrir el navegador
    setTimeout(() => {
        console.log("Abriendo panel de control en el navegador...");
        open("http://localhost:5173");
    }, 4000);
}

startApp();