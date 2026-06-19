# 🚀 SaaS Video Analyzer - FastAPI, Docker & yt-dlp

Bienvenido al repositorio de producción del **Video Analyzer SaaS**. Este proyecto está diseñado para uso personal, educativo e investigativo y permite extraer metadatos de enlaces de video de **YouTube, TikTok y Facebook** con precisión quirúrgica de manera 100% nativa.

La arquitectura se compone de un backend ultrarrápido con **FastAPI** que ejecuta el binario de **yt-dlp** en caliente, extrayendo manifiestos JSON listos para su consumo en una interfaz web moderna, responsiva y con modo oscuro inteligente.

---

## 🛠️ Requisitos del Entorno para Desarrollo Local

Para correr este proyecto de forma local de forma óptima, requieres:

1. **Python 3.10 o superior**
2. **FFmpeg instalado en el sistema** (Obligatorio para que `yt-dlp` fusione formatos de audio y video de alta fidelidad).
   - **Debian/Ubuntu/Kali:** `sudo apt install ffmpeg -y`
   - **macOS:** `brew install ffmpeg`
   - **Windows:** `choco install ffmpeg`

---

## 📂 Estructura del Proyecto

```bash
├── Dockerfile             # Configuración del contenedor docker optimizado
├── main.py                # Servidor FastAPI y endpoints de análisis (/api/analyze)
├── requirements.txt       # Librerías necesarias de Python (fastapi, yt-dlp, etc.)
├── render.yaml            # Configuración Render Blueprint para despliegue de 1-clic
├── README.md              # Este manual técnico de producción
├── static/
│   ├── style.css          # Estilización SaaS con variables de diseño CSS3
│   └── script.js          # Lógica interactiva con Javascript nativo
└── templates/
    └── index.html         # Interfaz web principal inyectada con Jinja2
```

---

## ⚙️ Configuración y Ejecución Local

### Paso 1: Configurar el Entorno Virtual
```bash
# Crear entorno virtual estable
python -m venv venv

# Activar el entorno virtual
# En Linux/macOS/Kali:
source venv/bin/activate
# En Windows:
.\venv\Scripts\activate
```

### Paso 2: Instalar Dependencias
```bash
pip install -r requirements.txt
```

### Paso 3: Arrancar el Servidor
```bash
python main.py
# O usando uvicorn de forma explícita:
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
Abre tu navegador de preferencia en `http://localhost:8000` y empieza a escanear tus enlaces de video favoritos.

---

## 🐳 Empaquetamiento y Testeo con Docker

Este proyecto incluye soporte de primer nivel para contenedores aislados de Docker. Esto garantiza un comportamiento idéntico en desarrollo y en servidores SaaS de la nube.

```bash
# Construir la imagen del contenedor
docker build -t video-analyzer-saas .

# Correr el contenedor mapeando el puerto 8000
docker run -p 8000:8000 video-analyzer-saas
```

---

## ☁️ Instrucciones Paso a Paso para Desplegar en Render

**Render** es la plataforma perfecta para este tipo de aplicaciones. No obstante, dado que `yt-dlp` requiere que `ffmpeg` esté en el PATH del sistema para procesar múltiples formatos pesados de video, **debemos desplegar utilizando un contenedor de Docker** (que ya viene preconfigurado en este repositorio).

### Método A: Despliegue Manual por Interfaz Gráfica (Recomendado)

1. Sube este código a un repositorio privado o público en tu cuenta de **GitHub**.
2. Ve a [Render.com](https://render.com) e inicia sesión.
3. En el panel principal, haz clic en **New +** y selecciona **Web Service**.
4. Conecta tu cuenta de GitHub y selecciona el repositorio de este proyecto.
5. Completa la configuración del servicio:
   - **Name:** `video-analyzer` (o el nombre que gustes)
   - **Environment:** Selecciona **Docker**
   - **Branch:** `main`
   - **Plan:** **Free** (Gratuito)
6. Despliega la pestaña de **Advanced** y añade la variable de entorno:
   - `PORT` = `8000`
7. Haz clic en **Create Web Service**. El constructor de Render descargará la imagen base de Python, instalará FFmpeg, compilará la imagen de Docker e iniciará tu servidor de manera automática.

### Método B: Despliegue Automatizado con Render Blueprint (YAML)

1. En tu panel de Render, ve al apartado de **Blueprints**.
2. Haz clic en **New Blueprint Instance**.
3. Selecciona tu repositorio.
4. Render leerá el archivo `render.yaml` provisto en este repositorio y creará el servicio Web configurado con las variables correspondientes sin que tengas que rellenar ningún formulario técnico.

---

## 💡 Prácticas Recomendadas para Producción

1. **Rotación de User-Agents:** Las plataformas bloquean peticiones repetidas provenientes de las IPs de centros de datos de la nube. Te recomendamos mantener tu versión de `yt-dlp` actualizada (se maneja automáticamente en producción a través de las actualizaciones del paquete npm o pip).
2. **Cold Starts:** En la capa gratuita de Render, tu contenedor se suspenderá si no recibe peticiones en 15 minutos. Al recibir una nueva visita, el primer análisis puede tomar unos 30 segundos mientras el contenedor se despierta. Esto es normal en servicios gratuitos.
