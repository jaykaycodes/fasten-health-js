const delay = (ms: number) => new Promise(res => setTimeout(res, ms))

import type { FastenApiConfig } from './client'
import { FastenApiError, FastenAuthError, FastenRateLimitError } from './errors'

export class FastenHttpClient {
  private readonly baseUrl: string
  private readonly timeout: number
  private readonly retryAttempts: number

  private authHeader(): string | null {
    if (!this.config.privateKey) return null

    return `Basic ${Buffer.from(`${this.config.publicKey}:${this.config.privateKey}`).toString('base64')}`
  }

  private addCommonQueryParams(url: URL, requiresAuth: boolean): void {
    if (!requiresAuth) {
      // Public endpoints need public_id and api_mode
      url.searchParams.set('public_id', this.config.publicKey)
      url.searchParams.set('api_mode', this.config.apiMode ?? 'live')
    }
  }

  constructor(private readonly config: FastenApiConfig) {
    this.baseUrl = config.baseUrl ?? 'https://api.connect.fastenhealth.com/v1'
    this.timeout = config.timeout ?? 30_000
    this.retryAttempts = config.retryAttempts ?? 3
  }

  get baseURL(): string {
    return this.baseUrl
  }

  get publicKey(): string {
    return this.config.publicKey
  }

  private async executeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    requiresAuth = true,
    attempt = 1,
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`)
    this.addCommonQueryParams(url, requiresAuth)
    const authHeader = this.authHeader()

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url.toString(), {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Fasten-SDK/1.0',
          ...(authHeader ? { Authorization: authHeader } : {}),
          ...options.headers,
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Handle rate limiting with exponential backoff
      if (response.status === 429 && attempt <= this.retryAttempts) {
        const retryAfter = Number(response.headers.get('Retry-After')) || Math.pow(2, attempt)
        await delay(retryAfter * 1000)
        return this.executeRequest<T>(endpoint, options, requiresAuth, attempt + 1)
      }

      // Handle authentication errors
      if (response.status === 401) {
        throw new FastenAuthError('Invalid API credentials')
      }

      // Handle rate limit errors (when retries exhausted)
      if (response.status === 429) {
        const retryAfter = Number(response.headers.get('Retry-After'))
        throw new FastenRateLimitError('Rate limit exceeded', retryAfter)
      }

      // Parse response body
      let body: unknown
      const contentType = response.headers.get('content-type')

      if (contentType?.includes('application/json')) {
        body = await response.json()
      } else {
        body = await response.text()
      }

      // Handle HTTP errors
      if (!response.ok) {
        throw FastenApiError.fromResponse(response.status, body)
      }

      return body as T
    } catch (error) {
      clearTimeout(timeoutId)

      if (error instanceof FastenApiError) {
        throw error
      }

      // Handle network errors with retry
      if (error instanceof Error && attempt <= this.retryAttempts) {
        await delay(Math.pow(2, attempt) * 1000)
        return this.executeRequest<T>(endpoint, options, requiresAuth, attempt + 1)
      }

      throw new FastenApiError(
        `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        0,
        'NETWORK_ERROR',
        error,
      )
    }
  }

  async raw(endpoint: string, options?: RequestInit, requiresAuth = true): Promise<Response> {
    return this.executeRequest<Response>(endpoint, options, requiresAuth)
  }

  async get<T>(endpoint: string, options?: RequestInit, requiresAuth = true): Promise<T> {
    return this.executeRequest<T>(endpoint, { ...options, method: 'GET' }, requiresAuth)
  }

  async post<T>(
    endpoint: string,
    data?: unknown,
    options?: RequestInit,
    requiresAuth = true,
  ): Promise<T> {
    return this.executeRequest<T>(
      endpoint,
      {
        ...options,
        method: 'POST',
        body: data ? JSON.stringify(data) : null,
      },
      requiresAuth,
    )
  }

  async put<T>(
    endpoint: string,
    data?: unknown,
    options?: RequestInit,
    requiresAuth = true,
  ): Promise<T> {
    return this.executeRequest<T>(
      endpoint,
      {
        ...options,
        method: 'PUT',
        body: data ? JSON.stringify(data) : null,
      },
      requiresAuth,
    )
  }

  async delete<T>(endpoint: string, options?: RequestInit, requiresAuth = true): Promise<T> {
    return this.executeRequest<T>(endpoint, { ...options, method: 'DELETE' }, requiresAuth)
  }
}
