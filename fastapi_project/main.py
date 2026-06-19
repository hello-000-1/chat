# -*- coding: utf-8 -*-
"""
    Video Analyzer SaaS - FastAPI & yt-dlp Backend Engine
    -----------------------------------------------------
    Este backend en FastAPI extrae metadata estructurada de videos de YouTube,
    TikTok y Facebook utilizando yt-dlp con ffmpeg. Listo para Render y Docker.
"""

import os
import re
from typing import Dict, Any, List
from fastapi import FastAPI, Request, HTTPException, status
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
import yt_dlp

app = FastAPI(
    title="Video Analyzer API",
    description="SaaS para análisis y extracción de metadatos de video",
    version="1.0.0"
)

# Configurar CORS para permitir peticiones desde cualquier origen (Seguridad SaaS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rutas de archivos estáticos y plantillas
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
static_path = os.path.join(BASE_DIR, "static")
templates_path = os.path.join(BASE_DIR, "templates")

# Crear directorios si no existen para evitar fallos de inicialización
os.makedirs(static_path, exist_ok=True)
os.makedirs(templates_path, exist_ok=True)

# Montar archivos estáticos para CSS, JS e Imágenes
app.mount("/static", StaticFiles(directory=static_path), name="static")

# Inicializar motor de plantillas Jinja2
templates = Jinja2Templates(directory=templates_path)

# RegEx para detección automática de plataformas
YOUTUBE_REGEX = re.compile(r'(youtube\.com|youtu\.be|youtube-nocookie\.com|shorts)', re.IGNORECASE)
TIKTOK_REGEX = re.compile(r'tiktok\.com', re.IGNORECASE)
FACEBOOK_REGEX = re.compile(r'(facebook\.com|fb\.watch|fb\.gg)', re.IGNORECASE)

def detectar_plataforma(url: str) -> str:
    """Detecta automáticamente la plataforma en base a expresiones regulares."""
    if YOUTUBE_REGEX.search(url):
        return "YouTube"
    elif TIKTOK_REGEX.search(url):
        return "TikTok"
    elif FACEBOOK_REGEX.search(url):
        return "Facebook"
    return "Genérica / Desconocida"

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """Ruta de inicio para servir la interfaz gráfica de usuario."""
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/api/health")
async def health_check():
    """Endpoint de estado para monitoreo en Render (Liveness/Readiness probes)."""
    return {"status": "healthy", "engine": "yt-dlp", "framework": "FastAPI"}

@app.post("/api/analyze")
async def analyze_video(payload: Dict[str, Any]):
    """
    Endpoint principal de análisis de URLs.
    Procesa enlaces usando yt-dlp y devuelve metadatos completos y ordenados de resolución.
    """
    url = payload.get("url")
    if not url or not isinstance(url, str) or not url.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Se requiere de una URL de video válida."
        )

    url_limpia = url.strip()
    plataforma = detectar_plataforma(url_limpia)

    # Configuración de rendimiento de yt-dlp (optimizado para Docker y entornos SaaS sin estado)
    ydl_opts = {
        'skip_download': True,        # Solo análisis técnico, nada de descargas pesadas
        'quiet': True,                 # Evitar ruido en los logs del servidor
        'no_warnings': True,           # Ignorar avisos innecesarios
        'extract_flat': False,         # Extraer metadata de hojas completas
        'playlist_items': '1',         # Ignorar listas infinitas, procesar solo el video primario
        'http_headers': {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'es-ES,es;q=0.8,en-US;q=0.5,en;q=0.3',
        }
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url_limpia, download=False)
            
            if not info:
                raise ValueError("No se pudieron extraer los flujos de metadatos del enlace provisto.")

            # Formatear la duración del video de forma legible
            duracion_segundos = info.get("duration")
            duracion_legible = "Desconocida"
            if duracion_segundos:
                segundos = int(duracion_segundos)
                horas = segundos // 3600
                minutos = (segundos % 3600) // 60
                segs = segundos % 60
                if horas > 0:
                    duracion_legible = f"{horas:02d}:{minutos:02d}:{segs:02d}"
                else:
                    duracion_legible = f"{minutos:02d}:{segs:02d}"

            # Formatear la fecha de subida (YYYYMMDD -> DD/MM/YYYY)
            fecha_cruda = info.get("upload_date")
            fecha_formateada = "No disponible"
            if fecha_cruda and len(fecha_cruda) == 8:
                fecha_formateada = f"{fecha_cruda[6:8]}/{fecha_cruda[4:6]}/{fecha_cruda[0:4]}"

            # Coleccionar e indexar los formatos utilizables
            formatos_brutos = info.get("formats", [])
            formatos_filtrados = []
            resoluciones_detectadas = set()

            for f in formatos_brutos:
                ext = f.get("ext", "unknown")
                w = f.get("width")
                h = f.get("height")
                vcodec = f.get("vcodec", "none")
                acodec = f.get("acodec", "none")

                tiene_video = vcodec != "none" and vcodec is not None
                tiene_audio = acodec != "none" and acodec is not None

                if not tiene_video and not tiene_audio:
                    continue

                if tiene_video:
                    res_label = f"{h}p" if h else (f"{w}p" if w else "Video")
                else:
                    res_label = "Audio únicamente"

                # Calcular tamaño estimado del fichero
                size_bytes = f.get("filesize") or f.get("filesize_approx")
                tamano_legible = "No disponible"
                if size_bytes:
                    tamano_legible = f"{round(size_bytes / (1024 * 1024), 2)} MB"

                tipo_flujo = "Video + Audio"
                if tiene_video and not tiene_audio:
                    tipo_flujo = "Solo Video (Mudo)"
                elif tiene_audio and not tiene_video:
                    tipo_flujo = "Solo Audio"

                # Evitar duplicados saturantes basándonos en la clave técnica
                clave_filtro = f"{res_label}-{ext}-{tipo_flujo}"
                if clave_filtro in resoluciones_detectadas:
                    continue

                download_url = f.get("url")

                formatos_filtrados.append({
                    "id": f.get("format_id", ""),
                    "extension": ext,
                    "resolution": res_label,
                    "type": tipo_flujo,
                    "size": tamano_legible,
                    "is_audio": not tiene_video,
                    "download_url": download_url
                })
                resoluciones_detectadas.add(clave_filtro)

            # Ordenar formatos por amigabilidad (Video+Audio de mayor rango primero)
            formatos_filtrados.sort(key=lambda x: (
                0 if x["type"] == "Video + Audio" else (1 if "Video" in x["type"] else 2)
            ))

            # Obtener miniatura de calidad
            thumbnail = info.get("thumbnail")
            if not thumbnail and info.get("thumbnails"):
                thumbs_ordenadas = sorted(info["thumbnails"], key=lambda x: x.get("width", 0), reverse=True)
                if thumbs_ordenadas:
                    thumbnail = thumbs_ordenadas[0].get("url")

            # Retornar estructura de datos SaaS
            return {
                "success": True,
                "data": {
                    "title": info.get("title", "Video sin título"),
                    "author": info.get("uploader") or info.get("channel") or "Autor Desconocido",
                    "duration": duracion_legible,
                    "upload_date": fecha_formateada,
                    "thumbnail": thumbnail or "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500",
                    "platform": plataforma,
                    "description": info.get("description", "")[:250] + "..." if info.get("description") else "Descripción no provista.",
                    "formats": formats_filtrados[:15],
                    "original_url": url_limpia,
                    "views": f"{info.get('view_count', 0):,}" if info.get("view_count") else "No disponible",
                    "likes": f"{info.get('like_count', 0):,}" if info.get("like_count") else "No disponible"
                }
            }

    except yt_dlp.utils.DownloadError as e:
        error_msg = str(e).split(';')[0]
        return JSONResponse(
            status_code=400,
            content={"success": False, "error": f"Error de yt-dlp: {error_msg}"}
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": f"Error del servidor de análisis: {str(e)}"}
        )

if __name__ == "__main__":
    import uvicorn
    # Leer puerto asignado en Render
    port = int(os.environ.get("PORT", 8000))
    print(f"Lanzando servidor SaaS de Análisis en Puerto {port}...")
    uvicorn.run("main.py:app", host="0.0.0.0", port=port, reload=True)
