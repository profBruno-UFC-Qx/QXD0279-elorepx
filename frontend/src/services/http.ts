import { tokenStorage } from './token';

const BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:3333').replace(/\/$/, '')

export interface DetalheErro { field: string; message: string }

export class ApiError extends Error {
  status: number
  code?: string
  details?: DetalheErro[]

  constructor(status: number, message: string, code?: string, details?: DetalheErro[]) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}


export function desembrulhar<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'data' in body && !('meta' in body)) {
    return (body as { data: T }).data
  }
  return body as T
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = tokenStorage.get()
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (res.status === 204) return undefined as T

  const json = await res.json().catch(() => null)
  if (!res.ok) {
    const erro = json?.error
    if (res.status === 401 && token) onUnauthorized?.()
    throw new ApiError(res.status, erro?.message ?? 'Erro inesperado. Tente novamente.', erro?.code, erro?.details)
  }
  return desembrulhar<T>(json)
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}

export function querystring(params: Record<string, string | number | boolean | undefined | null>): string {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '' && v !== false) q.set(k, String(v))
  }
  const s = q.toString()
  return s ? `?${s}` : ''
}

export function mensagemDeErro(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.details?.length) return err.details.map((d) => (d.field ? `${d.field}: ${d.message}` : d.message)).join(' · ')
    return err.message
  }
  return 'Não foi possível conectar ao servidor.'
}