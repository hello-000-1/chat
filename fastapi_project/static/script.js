/**
    VideoAnalyzer SaaS - Client-Side controller script for FastAPI
    Handles DOM updates, progress simulation, theme toggling, and clipboard copying
*/

document.addEventListener("DOMContentLoaded", () => {
    // DOM Element Declarations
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

    const loadingSteps = [
        { percent: 15, text: "Detectando origen de la URL..." },
        { percent: 40, text: "Contactando extractores de yt-dlp..." },
        { percent: 65, text: "Leyendo formatos de flujo de audio y video..." },
        { percent: 85, text: "Filtrando resoluciones sin redundancias..." },
        { percent: 95, text: "Presentando metadatos estructurados en UI..." }
    ];

    let timer = null;

    // Alternar Tema Dark/Light
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        const isLight = document.body.classList.contains("light-mode");
        
        if (isLight) {
            themeIcon.setAttribute("data-lucide", "moon");
        } else {
            themeIcon.setAttribute("data-lucide", "sun");
        }
        
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    });

    // Cerrar tarjeta de error
    closeErrorBtn.addEventListener("click", () => {
        errorCard.classList.add("hidden");
    });

    // Barra de progreso interactiva
    function runProgress() {
        loaderArea.classList.remove("hidden");
        errorCard.classList.add("hidden");
        resultArea.classList.add("hidden");
        analyzeBtn.disabled = true;
        
        let percent = 0;
        progressBar.style.width = "0%";
        loaderPercent.textContent = "0%";
        loaderStatus.textContent = "Iniciando análisis asíncrono...";

        timer = setInterval(() => {
            if (percent < 95) {
                percent += Math.floor(Math.random() * 5) + 2;
                if (percent > 95) percent = 95;
                
                progressBar.style.width = `${percent}%`;
                loaderPercent.textContent = `${percent}%`;

                const step = loadingSteps.find(s => percent <= s.percent);
                if (step) {
                    loaderStatus.textContent = step.text;
                }
            }
        }, 150);
    }

    function stopProgress(success) {
        clearInterval(timer);
        if (success) {
            progressBar.style.width = "100%";
            loaderPercent.textContent = "100%";
            loaderStatus.textContent = "¡Metadatos obtenidos con éxito!";
            setTimeout(() => {
                loaderArea.classList.add("hidden");
                analyzeBtn.disabled = false;
            }, 600);
        } else {
            loaderArea.classList.add("hidden");
            analyzeBtn.disabled = false;
        }
    }

    // Enviar formulario a FastAPI /api/analyze
    analyzeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const urlVal = videoUrlInput.value.trim();
        if (!urlVal) return;

        runProgress();

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url: urlVal })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                stopProgress(true);
                renderResults(result.data);
            } else {
                stopProgress(false);
                triggerError(result.error || "No se pudieron resolver los flujos del video.");
            }
        } catch (error) {
            stopProgress(false);
            triggerError("No hay comunicación con el backend de FastAPI. Inicia el servidor nativo.");
            console.error(error);
        }
    });

    // Presentar resultados en pantalla
    function renderResults(data) {
        vTitle.textContent = data.title;
        vAuthor.textContent = data.author;
        vDate.textContent = data.upload_date;
        vDuration.textContent = data.duration;
        vViews.textContent = data.views;
        vLikes.textContent = data.likes;
        vDescription.textContent = data.description || "Sin descripción proporcionada.";
        vThumbnail.src = data.thumbnail;
        vPlatform.textContent = data.platform;

        // Estilos para el Badge de plataforma
        vPlatform.className = "badge-platform";
        if (data.platform === "YouTube") {
            vPlatform.style.backgroundColor = "var(--yt-color)";
        } else if (data.platform === "TikTok") {
            vPlatform.style.backgroundColor = "#14b8a6";
        } else if (data.platform === "Facebook") {
            vPlatform.style.backgroundColor = "var(--fb-color)";
        } else {
            vPlatform.style.backgroundColor = "var(--color-accent)";
        }

        // Limpiar tabla previa
        formatsTableBody.innerHTML = "";

        if (!data.formats || data.formats.length === 0) {
            formatsTableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-secondary-dark); padding: 2rem;">
                        No se encontraron enlaces directos de descarga para este video.
                    </td>
                </tr>
            `;
        } else {
            data.formats.forEach(format => {
                const tr = document.createElement("tr");
                const iconType = format.is_audio ? "🎵" : "🎥";
                
                let action;
                if (format.download_url) {
                    action = `
                        <a href="${format.download_url}" target="_blank" rel="noopener noreferrer" class="btn-download">
                            <span>Abrir</span> <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
                        </a>
                    `;
                } else {
                    action = `<span style="color: var(--text-secondary-dark); font-size: 0.75rem; font-style: italic;">No disponible</span>`;
                }

                tr.innerHTML = `
                    <td><strong>${iconType} ${format.resolution}</strong></td>
                    <td><span class="badge" style="background-color: rgba(255, 255, 255, 0.03);">${format.type}</span></td>
                    <td style="font-family: monospace;">${format.size}</td>
                    <td><code style="background-color: rgba(255, 255, 255, 0.05); padding: 2px 6px; border-radius: 4px;">${format.extension}</code></td>
                    <td>${action}</td>
                `;
                formatsTableBody.appendChild(tr);
            });
        }

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        resultArea.classList.remove("hidden");
        resultArea.scrollIntoView({ behavior: "smooth" });
    }

    function triggerError(msg) {
        errorMsg.textContent = msg;
        errorCard.classList.remove("hidden");
        errorCard.scrollIntoView({ behavior: "smooth" });
    }
});

// Controlar pestañas de guía Render
window.switchGuideTab = function(event, tabId) {
    const contents = document.querySelectorAll(".guide-tab-content");
    contents.forEach(content => content.classList.remove("active"));
    
    const tabs = document.querySelectorAll(".bash-tab");
    tabs.forEach(tab => tab.classList.remove("active"));
    
    document.getElementById(tabId).classList.add("active");
    event.currentTarget.classList.add("active");
};

// Copiar códigos de guía rápida
window.copyGuideCode = function(button) {
    const codeBlock = button.previousElementSibling.querySelector("code");
    if (!codeBlock) return;
    
    navigator.clipboard.writeText(codeBlock.textContent).then(() => {
        const defaultContent = button.innerHTML;
        button.innerHTML = "✔️ Copiado!";
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = defaultContent;
            button.disabled = false;
        }, 1500);
    }).catch(err => {
        console.error("Fallo de copiado rutinario", err);
    });
};
