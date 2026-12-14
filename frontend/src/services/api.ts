import axios from 'axios';
import { appConfig } from '../config/appConfig';
export const api = axios.create({ baseURL: appConfig.apiBaseUrl, timeout: 120000 });
export function errorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return `Cannot reach the backend at ${appConfig.apiBaseUrl} (${e.message}).`;
    const detail = e.response.data?.detail ?? e.response.data?.message;
    return `Backend error ${e.response.status}: ${typeof detail === 'string' ? detail : JSON.stringify(detail ?? e.message)}`;
  }
  return e instanceof Error ? e.message : 'Unknown error';
}
