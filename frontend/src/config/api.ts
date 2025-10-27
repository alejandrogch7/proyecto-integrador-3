import axios from 'axios';

// URL base de tu backend de Django
export const API_BASE_URL = 'http://localhost:8000';

// Crea una instancia de axios con configuración predeterminada
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Opcional: interceptores para manejar tokens (si no usas AuthContext con defaults)
// Pero en tu caso, el AuthContext ya maneja el header Authorization

export default apiClient;