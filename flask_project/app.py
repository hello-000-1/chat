# -*- coding: utf-8 -*-
"""
    Analizador de Videos - Backend con Flask & yt-dlp
    --------------------------------------------------
    Este script inicializa el servidor Flask, expone los endpoints
    de análisis y utiliza yt-dlp para extraer metadatos de plataformas
    como YouTube, TikTok y Facebook.
"""

import os
import re
from flask import Flask, render_template, request, jsonify
import yt_dlp

app = Flask(__name__, template_folder='templates', static_folder='static')

# Expresiones regulares para la detección automática
YOUTUBE_REGEX = re.compile(r'(youtube\.com|youtu\.be|youtube-nocookie\.com|shorts)')
TIKTOK_REGEX = re.compile(r'tiktok\.com')
FACEBOOK_REGEX = re.compile(r'(facebook\.com|fb\.watch|fb\.gg)')

def detectar_plataforma(url):
    """
    Detecta automáticamente la plataforma basándose en patrones de la URL.
    """
    url_lower = url.lower()
    if YOUTUBE_REGEX.search(url_lower):
        return 'YouTube'
    elif TIKTOK_REGEX.search(url_lower):
        return 'TikTok'
    elif FACEBOOK_REGEX.search(url_lower):
        return 'Facebook'
    else:
        return 'Genérica / Desconocida'

@app.route('/')
def index():
    """Ruta principal que sirve la interfaz web."""
    return render_template('index.html')

@app.route('/api/analyze', methods=['POST'])
def analyze():
    """
    Endpoint principal para analizar la URL del video.
    Recibe un JSON con la propiedad 'url'.
    """
    # Verificar que la petición sea en JSON
    data = request.get_json()
    if not data or 'url' not in data:
        return jsonify({
            'success': False, 
            'error': 'La URL es requerida. Por favor, especifica un enlace válido.'
        }), 400
        
    url = data['url'].strip()
    if not url:
        return jsonify({
            'success': False, 
            'error': 'La URL no puede estar vacía.'
        }), 400
        
    plataforma = detectar_plataforma(url)
    
    # Configuración optimizada de yt-dlp para la extracción de información
    ydl_opts = {
        'skip_download': True,        # No descarga el archivo, solo analiza
        'quiet': True,                 # Reduce el output de consola
        'no_warnings': True,           # Ignora advertencias no críticas
        'extract_flat': False,         # Extrae toda la metadata enriquecida
        'playlist_items': '1',         # Si es lista de reproducción, toma solo el primero
        # User-Agent realista para evitar el bloqueo por parte de TikTok y YouTube (Errores 403 / 429)
        'http_headers': {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'es-ES,es;q=0.8,en-US;q=0.5,en;q=0.3',
        }
    }
    
    try:
        # Instanciar el objeto YoutubeDL extractor
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Extraer metadatos
            info = ydl.extract_info(url, download=False)
            
            if not info:
                raise ValueError("No se obtuvieron metadatos válidos de la URL especificada.")
                
            # Procesar formatos disponibles
            formatos_brutos = info.get('formats', [])
            formatos_procesados = []
            
            # Conjunto para realizar seguimiento y evitar resoluciones repetidas
            resoluciones_agregadas = set()
            
            for f in formatos_brutos:
                format_id = f.get('format_id', '')
                ext = f.get('ext', 'unknown')
                width = f.get('width')
                height = f.get('height')
                vcodec = f.get('vcodec', 'none')
                acodec = f.get('acodec', 'none')
                
                # Clasificar el tipo de flujo
                has_video = vcodec != 'none' and vcodec is not None
                has_audio = acodec != 'none' and acodec is not None
                
                if not has_video and not has_audio:
                    continue  # Saltar formatos sin contenido válido
                
                # Determinar label de resolución amigable
                if has_video:
                    if height:
                        res_label = f"{height}p"
                        if f.get('fps'):
                            res_label += f"{int(f['fps'])}"
                    elif width:
                        res_label = f"{width}p"
                    else:
                        res_label = "Video Standard"
                else:
                    res_label = "Audio únicamente"
                
                # Obtener tamaño de archivo (en bytes o aproximación)
                filesizeBytes = f.get('filesize') or f.get('filesize_approx')
                size_str = "No disponible"
                if filesizeBytes:
                    # Convertir a Megabytes
                    size_str = f"{round(filesizeBytes / (1024 * 1024), 2)} MB"
                
                # Definir tipo de flujo
                if has_video and has_audio:
                    tipo_flujo = "Video + Audio"
                elif has_video:
                    tipo_flujo = "Solo Video (Mudo)"
                else:
                    tipo_flujo = "Solo Audio"
                
                # Crear clave única por tipo y resolución para no saturar al usuario
                key_filtro = f"{res_label}-{ext}-{tipo_flujo}"
                if key_filtro in resoluciones_agregadas:
                    continue
                
                # Obtener la URL de descarga directa
                download_url = f.get('url')
                
                formatos_procesados.append({
                    'id': format_id,
                    'extension': ext,
                    'resolution': res_label,
                    'type': tipo_flujo,
                    'size': size_str,
                    'is_audio': not has_video,
                    'download_url': download_url
                })
                
                # Registrar para evitar redundancias
                resoluciones_agregadas.add(key_filtro)
            
            # Ordenar formatos: primero Video + Audio, luego solos, luego audios
            formatos_procesados.sort(key=lambda x: (
                0 if x['type'] == "Video + Audio" else (1 if "Video" in x['type'] else 2)
            ))
            
            # Formatear duración amigablemente
            duration_raw = info.get('duration')
            duracion_str = "Desconocida"
            if duration_raw:
                segundos_totales = int(duration_raw)
                horas = segundos_totales // 3600
                minutos = (segundos_totales % 3600) // 60
                segundos = segundos_totales % 60
                
                if horas > 0:
                    duracion_str = f"{horas:02d}:{minutos:02d}:{segundos:02d}"
                else:
                    duracion_str = f"{minutos:02d}:{segundos:02d}"
            
            # Formatear la fecha de subida (YYYYMMDD -> DD/MM/YYYY)
            upload_date_raw = info.get('upload_date')
            fecha_subida = "No disponible"
            if upload_date_raw and len(upload_date_raw) == 8:
                fecha_subida = f"{upload_date_raw[6:8]}/{upload_date_raw[4:6]}/{upload_date_raw[0:4]}"
            
            # Obtener vista previa/miniatura con mayor resolución posible
            thumbnail = info.get('thumbnail')
            if not thumbnail and info.get('thumbnails'):
                # Buscar con mayor ancho
                thumbs = sorted(info['thumbnails'], key=lambda x: x.get('width', 0), reverse=True)
                if thumbs:
                    thumbnail = thumbs[0].get('url')
            
            # Retornar respuesta exitosa estructurada
            return jsonify({
                'success': True,
                'data': {
                    'title': info.get('title', 'Video sin título'),
                    'author': info.get('uploader') or info.get('creator') or info.get('channel') or 'Autor Desconocido',
                    'duration': duracion_str,
                    'upload_date': fecha_subida,
                    'thumbnail': thumbnail or 'static/img/placeholder.png',
                    'platform': plataforma,
                    'description': info.get('description', '')[:300] + '...' if info.get('description') else 'Sin descripción disponible.',
                    'formats': formatos_procesados[:20], # Limitar a los 20 más destacados
                    'original_url': url,
                    'views': f"{info.get('view_count', 0):,}" if info.get('view_count') else 'No disponible',
                    'likes': f"{info.get('like_count', 0):,}" if info.get('like_count') else 'No disponible'
                }
            })
            
    except yt_dlp.utils.DownloadError as e:
        # Error específico al intentar procesar el sitio o bloqueo
        err_msg = str(e).split(';')[0]  # Limpiar log largo
        return jsonify({
            'success': False,
            'error': f"La plataforma rechazó la solicitud o el video no es accesible. Detalle: {err_msg}"
        }), 400
    except Exception as e:
        # Error general
        return jsonify({
            'success': False,
            'error': f"Ocurrió un error inesperado al analizar el video: {str(e)}"
        }), 500

if __name__ == '__main__':
    # Flask inicializado localmente en localhost:5000
    print("Iniciando servidor de Análisis de Video...")
    print("Accede a: http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
