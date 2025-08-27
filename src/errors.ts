export class FastenApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = 'FastenApiError'
  }

  static fromResponse(status: number, body: unknown): FastenApiError {
    const message =
      typeof body === 'object' && body && 'message' in body
        ? String(body.message)
        : `HTTP ${status} error`

    const code = typeof body === 'object' && body && 'code' in body ? String(body.code) : undefined

    return new FastenApiError(message, status, code, body)
  }
}

export class FastenAuthError extends FastenApiError {
  constructor(message = 'Authentication failed') {
    super(message, 401, 'AUTH_ERROR')
    this.name = 'FastenAuthError'
  }
}

export class FastenRateLimitError extends FastenApiError {
  constructor(
    message = 'Rate limit exceeded',
    public readonly retryAfter?: number,
  ) {
    super(message, 429, 'RATE_LIMIT_EXCEEDED')
    this.name = 'FastenRateLimitError'
  }
}
