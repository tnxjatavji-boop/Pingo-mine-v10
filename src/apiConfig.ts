export function getApiUrl(path: string): string {
  // 1. Check if VITE_API_URL is set in environment
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl) {
    const baseUrl = envUrl.endsWith("/") ? envUrl.slice(0, -1) : envUrl;
    return `${baseUrl}${path}`;
  }

  // 2. Fallback to automatic routing
  const hostname = window.location.hostname;
  const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
  const isCloudRun = hostname.endsWith("run.app");

  if (!isLocalhost && !isCloudRun) {
    const savedUrl = localStorage.getItem("backend_api_url");
    if (savedUrl) {
      const baseUrl = savedUrl.endsWith("/") ? savedUrl.slice(0, -1) : savedUrl;
      return `${baseUrl}${path}`;
    }
    // Default to the current shared preview URL of the applet so it works out of the box!
    const defaultBackend = "https://ais-pre-3xyvj7flkzhpm4jtclhmm6-28634364797.asia-southeast1.run.app";
    return `${defaultBackend}${path}`;
  }

  return path;
}
