import React, { useState, useEffect } from 'react';
import { 
  PlayCircle, 
  Sun, 
  Moon, 
  Video, 
  ArrowRight, 
  Youtube, 
  Facebook, 
  Link2, 
  Terminal, 
  Copy, 
  Info, 
  AlertTriangle, 
  DownloadCloud, 
  ExternalLink, 
  User, 
  Calendar, 
  Check,
  BookOpen,
  Cloud,
  FileCode,
  ShieldCheck
} from 'lucide-react';

interface Format {
  id: string;
  extension: string;
  resolution: string;
  type: string;
  size: string;
  is_audio: boolean;
  download_url: string;
}

interface VideoMetadata {
  title: string;
  author: string;
  duration: string;
  upload_date: string;
  thumbnail: string;
  platform: string;
  description: string;
  formats: Format[];
  original_url: string;
  views: string;
  likes: string;
}

export default function App() {
  // Estados de la aplicación
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [url, setUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [progressText, setProgressText] = useState<string>('');
  
  const [error, setError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  
  // Pestaña activa para la documentación de despliegue
  const [activeTab, setActiveTab] = useState<'git-prep' | 'docker-setup' | 'render-yml'>('git-prep');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Mensajes de paso progresivo
  const loadingSteps = [
    { percent: 15, text: "Detectando plataforma y validando URL..." },
    { percent: 40, text: "Estableciendo conexión con los extractores de metadatos..." },
    { percent: 65, text: "Buscando flujos de video y resoluciones disponibles..." },
    { percent: 85, text: "Analizando tamaños aproximados de archivos..." },
    { percent: 95, text: "Estructurando metadatos finales..." }
  ];

  // Alternar modo oscuro clase en document.documentElement
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Copiar comandos al portapapeles
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(id);
      setTimeout(() => setCopiedText(null), 2000);
    });
  };

  // Simulación y ejecución reales de la llamada a la API de análisis
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setProgress(0);
    setProgressText('Iniciando análisis...');
    setError(null);
    setMetadata(null);

    // Animación de progreso visual
    let currentPercent = 0;
    const progressInterval = setInterval(() => {
      if (currentPercent < 90) {
        currentPercent += Math.floor(Math.random() * 6) + 2;
        if (currentPercent > 90) currentPercent = 90;
        setProgress(currentPercent);

        const currentStep = loadingSteps.find(s => currentPercent <= s.percent);
        if (currentStep) {
          setProgressText(currentStep.text);
        }
      }
    }, 150);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      const result = await response.json();
      
      clearInterval(progressInterval);

      if (response.ok && result.success) {
        setProgress(100);
        setProgressText('¡Análisis completado!');
        setTimeout(() => {
          setMetadata(result.data);
          setLoading(false);
        }, 500);
      } else {
        setError(result.error || 'La URL ingresada no es válida o no está accesible de forma pública.');
        setLoading(false);
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      setError('Ocurrió un error al contactar al servidor de análisis. Asegúrate de que el backend se esté ejecutando.');
      setLoading(false);
    }
  };

  // Autodetectar plataforma para la insignia previa de ayuda visual
  const getUiPlatformDesign = (inputUrl: string) => {
    const lUrl = inputUrl.toLowerCase();
    if (/(youtube\.com|youtu\.be|shorts)/.test(lUrl)) {
      return { name: 'YouTube', color: 'bg-red-500/10 text-red-500 border-red-500/20' };
    }
    if (/tiktok\.com/.test(lUrl)) {
      return { name: 'TikTok', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
    }
    if (/(facebook\.com|fb\.watch|fb\.gg)/.test(lUrl)) {
      return { name: 'Facebook', color: 'bg-blue-600/10 text-blue-500 border-blue-600/20' };
    }
    return { name: 'Detección automática', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' };
  };

  const detectedUiPlatform = getUiPlatformDesign(url);

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Cabecera de la Aplicación */}
      <header className={`border-b sticky top-0 z-50 backdrop-blur-md transition-colors duration-300 ${darkMode ? 'bg-slate-900/85 border-slate-800' : 'bg-white/85 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <PlayCircle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-xl tracking-tight">
                  Video<span className="text-blue-600">Analyzer</span>
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 bg-blue-600/10 text-blue-600 rounded">v3.0</span>
              </div>
              <span className="text-xs text-slate-400 block dark:text-slate-400 light:text-slate-550">
                FastAPI, Docker & Render SaaS Engine
              </span>
            </div>
          </div>
          
          <button 
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2.5 rounded-full transition-colors ${darkMode ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            title="Cambiar tema de color"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Contenedor Principal */}
      <main className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-8">
        
        {/* Banner de Producción en Render */}
        <div className={`p-4 rounded-xl border flex items-start gap-3.5 transition-colors ${darkMode ? 'bg-blue-950/20 border-blue-900/30' : 'bg-blue-50/50 border-blue-100'}`}>
          <ShieldCheck className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm">
            <h3 className="font-semibold text-blue-600 dark:text-blue-400">Despliegue Listos para Producción (FastAPI + Docker + Render)</h3>
            <p className={`mt-0.5 leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Hemos estructurado y guardado todo el conjunto de archivos listos para subir a GitHub y desplegar directamente en <strong>Render</strong> usando <strong>Docker</strong> para asegurar que la binaria nativa de <code>ffmpeg</code> esté disponible. Los formatos mostrados a continuación simulan los extractos directos del backend de yt-dlp.
            </p>
          </div>
        </div>

        {/* Formulario de Análisis */}
        <section className={`p-6 rounded-2xl border transition-all ${darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-2 text-slate-400">
            <Link2 className="w-5 h-5 text-blue-600" />
            <h2 className={`font-bold text-lg ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
              Analizar Enlace de Video
            </h2>
          </div>
          <p className={`text-sm mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Prueba la interfaz pegando una URL de video público de YouTube, TikTok o Facebook para simular la detección automática y los resultados estructurados.
          </p>

          <form onSubmit={handleAnalyze} className="relative mb-6">
            <div className={`flex items-center rounded-xl border overflow-hidden transition-all focus-within:ring-2 focus-within:ring-blue-500/20 ${darkMode ? 'bg-slate-950 border-slate-850 focus-within:border-blue-500' : 'bg-slate-50 border-slate-200 focus-within:border-blue-600'}`}>
              <div className="pl-4 text-slate-400">
                <Video className="w-5 h-5" />
              </div>
              <input 
                type="url" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... , tiktok.com o facebook.com" 
                className="w-full bg-transparent border-0 outline-none px-3 py-4 text-sm font-medium focus:ring-0"
                required
              />
              <button 
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white font-semibold text-sm px-6 py-4 flex items-center gap-2 transition-all hover:bg-blue-700 disabled:opacity-50"
              >
                <span>{loading ? 'Analizando...' : 'Analizar'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            
            {/* Visual indicator of platform detection */}
            {url && (
              <div className="absolute -bottom-7 left-0 text-xs font-semibold flex items-center gap-1.5 transition-opacity">
                <span className="text-slate-400">Plataforma inferida:</span>
                <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${detectedUiPlatform.color}`}>
                  {detectedUiPlatform.name}
                </span>
              </div>
            )}
          </form>

          {/* Plataformas estáticas cubiertas */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800/10 dark:border-slate-800/50 text-xs">
            <span className="text-slate-400 font-medium">Plataformas soportadas:</span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-red-600/10 text-red-500`}>
              <Youtube className="w-3.5 h-3.5" /> Youtube
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-cyan-600/10 text-cyan-400`}>
              🎵 TikTok
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-blue-600/10 text-blue-500`}>
              <Facebook className="w-3.5 h-3.5" /> Facebook
            </span>
          </div>

          {/* Barra de progreso de operaciones largas */}
          {loading && (
            <div className={`mt-8 p-4 rounded-xl border animate-fade-in ${darkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-150'}`}>
              <div className="flex justify-between items-center text-xs font-semibold mb-2">
                <span className="text-blue-500">{progressText}</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden dark:bg-slate-800 Light:bg-slate-200">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-cyan-400 h-full rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2 italic leading-normal">
                Extrayendo manifiestos y decodificando cabeceras usando el extractor yt-dlp de FastAPI. Por favor, mantén esta pestaña activa.
              </p>
            </div>
          )}
        </section>

        {/* Tarjeta de error si existe */}
        {error && (
          <section className={`p-4 rounded-xl border flex items-center justify-between gap-4 animate-slide-in ${darkMode ? 'bg-red-950/10 border-red-900/30' : 'bg-red-50 border-red-100'}`}>
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-red-500">Error en el análisis técnico</h4>
                <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{error}</p>
              </div>
            </div>
            <button 
              type="button"
              onClick={() => setError(null)}
              className="text-slate-400 hover:text-slate-250 text-lg font-bold"
            >
              &times;
            </button>
          </section>
        )}

        {/* Resultados del Análisis Técnico */}
        {metadata && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-in">
            
            {/* Detalles del video */}
            <article className={`p-5 rounded-2xl border flex flex-col gap-4 relative lg:col-span-1 ${darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className={`absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase text-white bg-blue-600`}>
                {metadata.platform}
              </span>

              {/* Imagen Miniatura */}
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                <img 
                  src={metadata.thumbnail} 
                  alt="Miniatura del Video" 
                  className="w-full h-full object-cover select-none"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500';
                  }}
                />
                <span className="absolute bottom-2.5 right-2.5 bg-black/80 px-2 py-0.5 rounded text-[10px] font-bold text-white tracking-widest leading-none">
                  {metadata.duration}
                </span>
              </div>

              {/* Datos principales */}
              <div className="flex flex-col gap-1.5">
                <h3 className={`font-bold text-base leading-snug line-clamp-2 ${darkMode ? 'text-slate-100' : 'text-slate-850'}`}>
                  {metadata.title}
                </h3>
                
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 mt-1">
                  <span className="flex items-center gap-1 font-medium text-slate-300">
                    <User className="w-3.5 h-3.5 text-blue-500" /> {metadata.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {metadata.upload_date}
                  </span>
                </div>
              </div>

              {/* Visualización de likes y vistas */}
              <div className={`grid grid-cols-2 gap-3 p-3 rounded-xl border text-center ${darkMode ? 'bg-slate-950/50 border-slate-850' : 'bg-slate-50 border-slate-100'}`}>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Vistas</span>
                  <strong className="text-sm">{metadata.views}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Me gusta</span>
                  <strong className="text-sm">{metadata.likes}</strong>
                </div>
              </div>

              {/* Descripción breve */}
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-bold text-blue-500 uppercase tracking-widest">Descripción</span>
                <p className={`text-xs leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {metadata.description}
                </p>
              </div>
            </article>

            {/* Resoluciones y Enlaces de descargas */}
            <article className={`p-6 rounded-2xl border lg:col-span-2 ${darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-300 shadow-sm'}`}>
              <div className="flex items-center justify-between gap-4 mb-4 border-b border-slate-800/20 pb-4">
                <div>
                  <h3 className={`font-bold text-lg flex items-center gap-2 ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                    <DownloadCloud className="w-5 h-5 text-blue-500" /> Resoluciones y Formatos Detectados
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">Extraídos asíncronamente desde las tablas de yt-dlp</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs gap-4 border-collapse">
                  <thead>
                    <tr className={`border-b ${darkMode ? 'border-slate-800 text-slate-450' : 'border-slate-150 text-slate-500'}`}>
                      <th className="py-3 px-4 font-bold text-left">Calidad / Extensión</th>
                      <th className="py-3 px-4 font-bold text-center">Tipo</th>
                      <th className="py-3 px-4 font-bold text-right font-mono">Tamaño</th>
                      <th className="py-3 px-4 font-bold text-center">Formato de Video</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metadata.formats.map((format, idx) => (
                      <tr key={idx} className={`border-b transition-colors ${darkMode ? 'border-slate-850 hover:bg-slate-850/20' : 'border-slate-100 hover:bg-slate-50'}`}>
                        <td className="py-3 px-4 font-bold flex items-center gap-2">
                          <span className="text-base select-none">{format.is_audio ? '🎵' : '🎥'}</span>
                          <div>
                            <span className={darkMode ? 'text-slate-200' : 'text-slate-850'}>{format.resolution}</span>
                            <span className="block text-[9px] uppercase tracking-widest text-slate-450 dark:text-slate-500 font-bold">{format.extension}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            format.type === 'Video + Audio' 
                              ? 'bg-blue-600/10 text-blue-500' 
                              : format.type === 'Solo Video (Mudo)' 
                                ? 'bg-amber-600/10 text-amber-500' 
                                : 'bg-emerald-600/10 text-emerald-500'
                          }`}>
                            {format.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold font-mono text-slate-450">
                          {format.size}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <a 
                            href={format.download_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] px-3 py-1.5 rounded transition-all shadow-sm hover:shadow-md"
                          >
                            <span>Obtener Formato</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

          </section>
        )}

        {/* Sección de Documentación de Despliegue en Render / Docker */}
        <section className={`p-6 rounded-2xl border transition-all ${darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-2 text-slate-450">
            <Terminal className="w-5 h-5 text-blue-600" />
            <h2 className={`font-bold text-lg ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
              Guía de Despliegue para Producción & Render
            </h2>
          </div>
          <p className={`text-sm mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Diseñado para un despliegue de 1-click. Sigue estas instrucciones interactivas para publicar tu clon nativo utilizando Docker.
          </p>

          {/* Selector de Pestañas de la Guía */}
          <div className="flex border-b border-slate-800/15 dark:border-slate-800 flex-wrap gap-2 mb-6">
            <button 
              type="button"
              onClick={() => setActiveTab('git-prep')}
              className={`pb-3 px-4 font-bold text-xs border-b-2 transition-all ${activeTab === 'git-prep' ? 'border-blue-600 text-blue-500' : 'border-transparent text-slate-450 hover:text-slate-200'}`}
            >
              1. Preparar Git
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('docker-setup')}
              className={`pb-3 px-4 font-bold text-xs border-b-2 transition-all ${activeTab === 'docker-setup' ? 'border-blue-600 text-blue-500' : 'border-transparent text-slate-450 hover:text-slate-200'}`}
            >
              2. Configurar Dockerfile
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('render-yml')}
              className={`pb-3 px-4 font-bold text-xs border-b-2 transition-all ${activeTab === 'render-yml' ? 'border-blue-600 text-blue-500' : 'border-transparent text-slate-450 hover:text-slate-200'}`}
            >
              3. Despliegue render.yaml
            </button>
          </div>

          {/* Pestaña 1: Preparar Git */}
          {activeTab === 'git-prep' && (
            <div className="flex flex-col gap-3 animate-fade-in">
              <p className={`text-xs ${darkMode ? 'text-slate-300' : 'text-slate-650'}`}>
                Inicializa tu repositorio en el directorio <code>/fastapi_project/</code> y sube el contenido estructurado a tu cuenta personal de GitHub:
              </p>
              <div className="relative rounded-lg overflow-hidden bg-slate-950 p-4 border border-slate-800 font-mono text-xs text-emerald-450 leading-normal max-w-full overflow-x-auto">
                <pre>{`# Moverte al folder del proyecto
cd fastapi_project/

# Inicializar Git
git init
git add .
git commit -m "feat: Video Analyzer SaaS con FastAPI y Docker"

# Vincular y registrar cambios en GitHub
git branch -M main
git remote add origin https://github.com/TU_USER/analizador-saas.git
git push -u origin main`}</pre>
                <button 
                  type="button"
                  onClick={() => handleCopy("cd fastapi_project/\ngit init\ngit add .\ngit commit -m \"feat: Video Analyzer SaaS con FastAPI y Docker\"\ngit branch -M main\ngit remote add origin https://github.com/TU_USER/analizador-saas.git\ngit push -u origin main", "git-prep")}
                  className="absolute top-3 right-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-indigo-200 p-2 rounded text-xs flex items-center gap-1 font-sans font-semibold border border-slate-700 transition"
                >
                  {copiedText === 'git-prep' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText === 'git-prep' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Pestaña 2: Dockerfile */}
          {activeTab === 'docker-setup' && (
            <div className="flex flex-col gap-3 animate-fade-in">
              <p className={`text-xs ${darkMode ? 'text-slate-300' : 'text-slate-650'}`}>
                Este Dockerfile asegura la instalación de <code>ffmpeg</code> en Render para que no experimentes fallos de codec o de fusión al analizar resoluciones superiores a 720p:
              </p>
              <div className="relative rounded-lg overflow-hidden bg-slate-950 p-4 border border-slate-800 font-mono text-xs text-slate-300 leading-normal max-w-full overflow-x-auto">
                <pre>{`FROM python:3.11-slim

# Desactivar cache de escritura de python
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Instalar FFmpeg integrado en Debian
RUN apt-get update && \
    apt-get install -y --no-install-recommends ffmpeg && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

COPY . /app/
EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`}</pre>
                <button 
                  type="button"
                  onClick={() => handleCopy("FROM python:3.11-slim\nENV PYTHONDONTWRITEBYTECODE=1\nENV PYTHONUNBUFFERED=1\nWORKDIR /app\nRUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*\nCOPY requirements.txt /app/\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . /app/\nEXPOSE 8000\nCMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]", "docker-setup")}
                  className="absolute top-3 right-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-indigo-200 p-2 rounded text-xs flex items-center gap-1 font-sans font-semibold border border-slate-700 transition"
                >
                  {copiedText === 'docker-setup' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText === 'docker-setup' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Pestaña 3: render.yaml blueprint */}
          {activeTab === 'render-yml' && (
            <div className="flex flex-col gap-3 animate-fade-in">
              <p className={`text-xs ${darkMode ? 'text-slate-300' : 'text-slate-650'}`}>
                El archivo <code>render.yaml</code> permite mapear y provisionar el clúster entero de Web Service con un solo clic:
              </p>
              <div className="relative rounded-lg overflow-hidden bg-slate-950 p-4 border border-slate-800 font-mono text-xs text-slate-300 leading-normal max-w-full overflow-x-auto">
                <pre>{`services:
  - type: web
    name: analizador-video-saas
    plan: free
    env: docker
    dockerContext: .
    dockerfilePath: Dockerfile
    envVars:
      - key: PORT
        value: 8000
    healthCheckPath: /api/health`}</pre>
                <button 
                  type="button"
                  onClick={() => handleCopy("services:\n  - type: web\n    name: analizador-video-saas\n    plan: free\n    env: docker\n    dockerContext: .\n    dockerfilePath: Dockerfile\n    envVars:\n      - key: PORT\n        value: 8000\n    healthCheckPath: /api/health", "render-yml")}
                  className="absolute top-3 right-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-indigo-200 p-2 rounded text-xs flex items-center gap-1 font-sans font-semibold border border-slate-700 transition"
                >
                  {copiedText === 'render-yml' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText === 'render-yml' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Estructura Del Proyecto */}
        <section className={`p-6 rounded-2xl border transition-all ${darkMode ? 'bg-slate-900 border-slate-850' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-2 text-slate-450">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h2 className={`font-bold text-lg ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
              Estructura Del Proyecto en tu Directorio
            </h2>
          </div>
          <p className="text-xs text-slate-400 mb-6">
            Hemos depositado y formateado cada archivo solicitado para el proyecto nativo en FastAPI en el directorio <code>/fastapi_project/</code>. Puedes abrirlos, inspeccionarlos y copiarlos libremente:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center gap-2 text-blue-500 font-bold mb-1">
                <FileCode className="w-4 h-4" />
                <span>main.py</span>
              </div>
              <p className="text-slate-400 leading-normal">Servidor FastAPI optimizado, endpoints CORS y mapeadores de formatos de yt-dlp.</p>
            </div>

            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center gap-2 text-blue-500 font-bold mb-1">
                <FileCode className="w-4 h-4" />
                <span>templates/index.html</span>
              </div>
              <p className="text-slate-400 leading-normal">Interfaz moderna con inyección Jinja2, Lucide Icons y selectores responsivos.</p>
            </div>

            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center gap-2 text-blue-500 font-bold mb-1">
                <FileCode className="w-4 h-4" />
                <span>static/style.css & script.js</span>
              </div>
              <p className="text-slate-400 leading-normal">Controladores estáticos DOM, animaciones de carga lineal y variables Dark/Light.</p>
            </div>

            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center gap-2 text-blue-500 font-bold mb-1">
                <Cloud className="w-4 h-4" />
                <span>requirements & Dockerfile</span>
              </div>
              <p className="text-slate-400 leading-normal">Instalación nativa de <code>ffmpeg</code>, dependencias exactas y YAML blueprint de Render.</p>
            </div>
          </div>
        </section>

      </main>

      {/* Pie de Página */}
      <footer className={`border-t py-8 text-xs text-center transition-colors ${darkMode ? 'bg-slate-950 border-slate-900 text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-500'}`}>
        <div className="max-w-6xl mx-auto px-4 flex flex-col gap-2">
          <p>© 2026 VideoAnalyzer. Desarrollado como material académico e investigativo y un entorno de desarrollo seguro.</p>
          <p className="italic text-[10px] opacity-80 max-w-2xl mx-auto">
            Aviso de uso ético: Esta aplicación debe utilizarse únicamente con contenidos multimedia sobre los cuales poseas derechos legales de acceso o descarga según las condiciones del servicio de cada plataforma.
          </p>
        </div>
      </footer>

    </div>
  );
}
