/**
    VideoAnalyzer - Script de Control de Interfaz (Frontend)
    Proporciona interactividad con la API de Flask, controla las barras de progreso,
    el cambio de tema, el copiado de código y las pestañas de Kali Linux.
*/

document.addEventListener("DOMContentLoaded", () => {
    // Referencias a elementos del DOM
    const analyzeForm = document.getElementById("analyzeForm");
    const videoUrlInput = document.getElementById("videoUrl");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const loaderArea = document.getElementById("loaderArea");
    const progressBar = document.getElementById("progressBar");
    const loaderStatus = document.getElementById("loaderStatus");
    const loaderPercent = document.getElementById("loaderPercent");
    
    const errorCard = document.getElementById("errorCard");
    const errorMsg = document.getElementById("errorMsg");
    const closeErrorBtn = document.getElementById("closeErrorBtn");
    
    const resultArea = document.getElementById("resultArea");
    const vPlatform = document.getElementById("vPlatform");
    const vThumbnail = document.getElementById("vThumbnail");
    const vDuration = document.getElementById("vDuration");
    const vTitle = document.getElementById("vTitle");
    const vAuthor = document.getElementById("vAuthor");
    const vDate = document.getElementById("vDate");
    const vViews = document.getElementById("vViews");
    const vLikes = document.getElementById("vLikes");
    const vDescription = document.getElementById("vDescription");
    const formatsTableBody = document.getElementById("formatsTableBody");
    
    const themeBtn = document.getElementById("themeBtn");
    const themeIcon = document.getElementById("themeIcon");

    // Mensajes de estado simulados en la barra de progreso para retroalimentación visual orgánica
    const loadingSteps = [
        { percent: 15, status: "Detectando plataforma y validando URL..." },
        { percent: 35, status: "Estableciendo conexión con los extractores de metadatos..." },
        { percent: 60, status: "Buscando flujos de video y resoluciones disponibles..." },
        { percent: 85, status: "Analizando tamaños aproximados de archivos..." },
        { percent: 95, status: "Estructurando metadatos finales..." }
    ];

    let progressInterval = null;

    /**
     * Alternar Tema Claro y Oscuro
     */
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        const isLight = document.body.classList.contains("light-mode");
        
        // Cambiar icono de Lucide según corresponda
        if (isLight) {
            themeIcon.setAttribute("data-lucide", "moon");
        } else {
            themeIcon.setAttribute("data-lucide", "sun");
        }
        
        // Re-crear iconos de lucide para actualizar el renderizado
        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    });

    /**
     * Cerrar recuadro de error
     */
    closeErrorBtn.addEventListener("click", () => {
        errorCard.classList.add("hidden");
    });

    /**
     * Iniciar Animación de Barra de Progreso
     */
    function iniciarProgreso() {
        loaderArea.classList.remove("hidden");
        errorCard.classList.add("hidden");
        resultArea.classList.add("hidden");
        analyzeBtn.disabled = true;
        
        let currentPercent = 0;
        let stepIndex = 0;
        
        progressBar.style.width = "0%";
        loaderPercent.textContent = "0%";
        loaderStatus.textContent = "Iniciando análisis...";

        progressInterval = setInterval(() => {
            if (currentPercent < 95) {
                // Incrementar aleatoriamente para simular actividad real de scraping
                currentPercent += Math.floor(Math.random() * 5) + 2;
                if (currentPercent > 95) currentPercent = 95;
                
                progressBar.style.width = `${currentPercent}%`;
                loaderPercent.textContent = `${currentPercent}%`;

                // Actualizar textos basados en el rango alcanzado
                const step = loadingSteps.find(s => currentPercent <= s.percent);
                if (step) {
                    loaderStatus.textContent = step.status;
                }
            }
        }, 150);
    }

    /**
     * Finalizar Barra de Progreso
     */
    function terminarProgreso(completadoConExito) {
        clearInterval(progressInterval);
        
        if (completadoConExito) {
            progressBar.style.width = "100%";
            loaderPercent.textContent = "100%";
            loaderStatus.textContent = "¡Análisis Completado!";
            
            setTimeout(() => {
                loaderArea.classList.add("hidden");
                analyzeBtn.disabled = false;
            }, 600);
        } else {
            loaderArea.classList.add("hidden");
            analyzeBtn.disabled = false;
        }
    }

    /**
     * Enviar Solicitud de Análisis a Flask
     */
    analyzeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const urlValue = videoUrlInput.value.trim();
        if (!urlValue) return;

        iniciarProgreso();

        try {
            // Petición POST a la API local de Flask
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url: urlValue })
            });

            const result = await response.getJSON ? await response.getJSON() : await response.json();

            if (response.ok && result.success) {
                terminarProgreso(true);
                mostrarResultados(result.data);
            } else {
                terminarProgreso(false);
                mostrarError(result.error || "No se pudo obtener información del video.");
            }
        } catch (error) {
            terminarProgreso(false);
            mostrarError("Error al comunicar con el servidor Flask. Asegúrate de que el backend se esté ejecutando en local.");
            console.error("Fetch Error:", error);
        }
    });

    /**
     * Renderizar Resultados del Video
     */
    function mostrarResultados(data) {
        // Asignar textos
        vTitle.textContent = data.title;
        vAuthor.textContent = data.author;
        vDate.textContent = data.upload_date;
        vDuration.textContent = data.duration;
        vViews.textContent = data.views;
        vLikes.textContent = data.likes;
        vDescription.textContent = data.description || "Sin descripción proporcionada.";
        
        // Thumbnail & Plataforma
        vThumbnail.src = data.thumbnail;
        vPlatform.textContent = data.platform;
        
        // Estilo visual del Badge según la plataforma detectada
        vPlatform.className = "badge-platform"; // reset
        if (data.platform === "YouTube") {
            vPlatform.style.backgroundColor = "var(--yt-color)";
        } else if (data.platform === "TikTok") {
            vPlatform.style.backgroundColor = "#20bcc6";
        } else if (data.platform === "Facebook") {
            vPlatform.style.backgroundColor = "var(--fb-color)";
        } else {
            vPlatform.style.backgroundColor = "var(--color-accent)";
        }

        // Limpiar filas previas de formatos
        formatsTableBody.innerHTML = "";

        if (!data.formats || data.formats.length === 0) {
            formatsTableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-secondary-dark); padding: 2rem;">
                        No se detectaron enlaces de formatos directos públicos. Esto es normal en plataformas altamente protegidas.
                    </td>
                </tr>
            `;
        } else {
            // Renderizar nuevos formatos
            data.formats.forEach(format => {
                const tr = document.createElement("tr");

                // Icono para tipo o resolución
                const iconType = format.is_audio ? "🎵" : "🎥";
                
                // Botón de Enlace, si ydl expone el url real, de lo contrario un aviso técnico
                let actionElement;
                if (format.download_url) {
                    actionElement = `
                        <a href="${format.download_url}" target="_blank" rel="noopener noreferrer" class="btn-download">
                            <span>Descargar</span> <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
                        </a>
                    `;
                } else {
                    actionElement = `
                        <span style="color: var(--text-secondary-dark); font-size: 0.775rem; font-style: italic;">
                            Extracción indirecta
                        </span>
                    `;
                }

                tr.innerHTML = `
                    <td><strong>${iconType} ${format.resolution}</strong></td>
                    <td><span class="badge" style="background-color: rgba(255, 255, 255, 0.04); font-size: 0.75rem;">${format.type}</span></td>
                    <td style="font-family: monospace;">${format.size}</td>
                    <td><code style="background-color: rgba(0, 0, 0, 0.2); padding: 2px 6px; border-radius: 4px;">${format.extension}</code></td>
                    <td>${actionElement}</td>
                `;

                formatsTableBody.appendChild(tr);
            });
        }

        // Re-crear iconos de lucide agregados dinámicamente
        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }

        // Mostrar el bloque con un ligero efecto de transición
        resultArea.classList.remove("hidden");
        // Desplazarse suavemente al inicio del resultado
        resultArea.scrollIntoView({ behavior: "smooth" });
    }

    /**
     * Mostrar Alerta de Error
     */
    function mostrarError(msg) {
        errorMsg.textContent = msg;
        errorCard.classList.remove("hidden");
        // Desplazarse al recuadro de error
        errorCard.scrollIntoView({ behavior: "smooth" });
    }
});

/**
 * Controlar pestañas de guía Kali Linux
 */
window.switchBashTab = function(event, tabId) {
    // Esconder todas las pestañas de comandos
    const contents = document.querySelectorAll(".bash-tab-content");
    contents.forEach(content => content.classList.remove("active"));
    
    // Quitar clase activa de los botones
    const tabs = document.querySelectorAll(".bash-tab");
    tabs.forEach(tab => tab.classList.remove("active"));
    
    // Activar pestaña solicitada
    document.getElementById(tabId).classList.add("active");
    event.currentTarget.classList.add("active");
};

/**
 * Copiar Código de los bloques de guía al portapapeles
 */
window.copyCode = function(button) {
    const codeBlock = button.previousElementSibling.querySelector("code");
    if (!codeBlock) return;
    
    const textToCopy = codeBlock.textContent;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        const originalHTML = button.innerHTML;
        button.innerHTML = `✔️ Copiado!`;
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
        }, 1500);
    }).catch(err => {
        console.error("No se pudo copiar el texto del terminal: ", err);
    });
};
