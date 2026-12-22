// Formatos compartidos por las pantallas del Módulo de Carga de datos.
const dos = (n) => String(n).padStart(2, '0');

export const formatFecha = (fecha) => {
    if (!fecha) return '—';
    const d = new Date(fecha);
    if (Number.isNaN(d.getTime())) return '—';
    return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
};

export const formatNumero = (n, decimales = 0) =>
    n === null || n === undefined || n === ''
        ? '—'
        : Number(n).toLocaleString('es-MX', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

export const formatTamano = (bytes) => {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatDuracion = (ms) => {
    if (ms === null || ms === undefined) return '—';
    const s = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(s / 60);
    return m > 0 ? `${m} min ${dos(s % 60)} s` : `${s} s`;
};

/** "2026 · AGOSTO" · "2026 · AGOSTO y 2026 · SEPTIEMBRE" · "2023 · ENERO a 2026 · SEPTIEMBRE (45 periodos)". */
export const textoPeriodos = (periodos = []) => {
    if (!periodos.length) return '—';
    if (periodos.length <= 2) return periodos.map((p) => p.texto).join(' y ');
    return `${periodos[0].texto} a ${periodos[periodos.length - 1].texto} (${periodos.length} periodos)`;
};

/** Letra de columna estilo Excel (0 → A, 26 → AA). */
export const letraColumna = (indice) => {
    let n = indice + 1;
    let letra = '';
    while (n > 0) {
        const r = (n - 1) % 26;
        letra = String.fromCharCode(65 + r) + letra;
        n = Math.floor((n - 1) / 26);
    }
    return letra;
};

export const TIPOS_DATO = { TEXTO: 'Texto', NUMERO: 'Número', ENTERO: 'Entero', FECHA: 'Fecha' };

/** Nombre de archivo seguro para descargar: letras, números, punto, guion, guion bajo, paréntesis y espacio; lo demás (barras, comillas, <, >…) se cambia por "_". */
export const nombreDeArchivoSeguro = (nombre) => String(nombre ?? '').replace(/[^\p{L}\p{N}._() -]/gu, '_').replace(/^\.+/, '_') || 'archivo';

/** Guarda en el equipo un archivo recibido de la API (el enlace es temporal y no lleva contenido: solo dispara la descarga). */
export const guardarArchivo = (blob, nombre) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreDeArchivoSeguro(nombre);
    a.click(); // el enlace no necesita estar en la página para descargar
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Quita el HTML que customFetch agrega a sus mensajes de error (<br>), para mostrarlos como texto. */
export const textoError = (e) => String(e?.message || e || 'Ocurrió un error inesperado.').replace(/<br\s*\/?>/gi, ' ');
