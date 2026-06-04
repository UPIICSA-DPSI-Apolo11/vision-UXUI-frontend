const TOKEN_KEY = 'sigcao_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

type ApiJson = Record<string, unknown>;

export async function apiFetch<T extends ApiJson>(
  url: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; body: T }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, { ...init, headers });
    const body = (await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, status: res.status, body };
  } catch (err) {
    const isCors =
      err instanceof TypeError &&
      (String(err.message).includes('Failed to fetch') || String(err.message).includes('NetworkError'));
    console.error('[API]', url, err);
    return {
      ok: false,
      status: 0,
      body: {
        exito: false,
        mensaje: isCors
          ? 'Error CORS: en local usa npm run dev con proxy (/api-sales). Si llamas Azure directo, el backend debe permitir tu origen (ej. http://localhost:5175).'
          : 'Sin conexión con el servidor.',
      } as T,
    };
  }
}

export function readExito(body: ApiJson, httpOk: boolean): boolean {
  if (typeof body.exito === 'boolean') return body.exito;
  return httpOk;
}

export function readMensaje(body: ApiJson, fallback: string): string {
  const msg = body.mensaje ?? body.message;
  return typeof msg === 'string' ? msg : fallback;
}
