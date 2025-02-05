export const fetchWithAuth = async (url, options = {}) => {
    // Recupera el objeto completo del localStorage y parsea
    const authData = JSON.parse(localStorage.getItem('authToken')); 

    // Verifica que exista el objeto y que el token esté presente
    if (!authData || !authData.token) {
        throw new Error("No se encontró el token de autenticación. Inicia sesión nuevamente.");
    }

    // Extrae el token
    const token = authData.token;

    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
        localStorage.removeItem('authToken');
        window.location.href = '/';
        throw new Error('No autorizado. Por favor, inicia sesión de nuevo.');
    }

    return response;
};
