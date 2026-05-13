let API_URL = '';

export function setApiUrl(url: string) {
  API_URL = url;
}

export function getApiUrl() {
  if (!API_URL) {
    throw new Error('API_URL não configurada');
  }
  return API_URL;
}