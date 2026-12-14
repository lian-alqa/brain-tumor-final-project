export const appConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  // Mock only when explicitly enabled, so a missing setting never produces fake results.
  useMock: import.meta.env.VITE_USE_MOCK_API === 'true',
  maxFileMb: 10,
  accepted: ['image/png', 'image/jpeg'],
};
