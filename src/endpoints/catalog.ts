import type { FastenHttpClient } from '../client.http'
import { FastenApiError } from '../errors'

// Catalog Search Types
export interface FastenCatalogSearchRequest {
  query: string
  searchAfter?: [number, string, string]
}

export interface FastenCatalogEndpoint {
  id: string
  platform_type: string
}

export interface FastenCatalogPortal {
  id: string
  name: string
  description: string
  endpoints: FastenCatalogEndpoint[]
}

export interface FastenCatalogBrand {
  id: string
  identifiers: {
    npi: string
  }
  last_updated: string
  name: string
  brand_website: string
  aliases: string[]
  description: string
  portal_ids?: string[]
  brand_ids: string[]
  sort_name: string
  hidden: boolean
  platform_type: string
  portals: FastenCatalogPortal[]
  locations: string[]
}

export interface FastenCatalogSearchHit {
  _index: string
  _type: string
  _id: string
  _score: number
  _source: FastenCatalogBrand
  sort: [number, string, string]
}

export interface FastenCatalogSearchResponse {
  success: boolean
  data: {
    took: number
    timed_out: boolean
    _shards: {
      total: number
      successful: number
      skipped: number
      failed: number
    }
    hits: {
      total: {
        value: number
        relation: string
      }
      max_score: number
      hits: FastenCatalogSearchHit[]
    }
  }
}

// Catalog Get Types
export interface FastenCatalogGetRequest {
  brandId?: string
  portalId?: string
}

export interface FastenCatalogEntry {
  id: string
  last_updated: string
  name: string
  portal_website: string
  description: string
  endpoint_ids: string[]
}

export interface FastenCatalogGetResponse {
  success: boolean
  error: string
  data: FastenCatalogEntry
}

/**
 * Catalog API endpoints for searching and retrieving healthcare institution information
 */
export class CatalogEndpoints {
  constructor(private readonly client: FastenHttpClient) {}

  /**
   * Search for healthcare institutions supported by Fasten Connect
   */
  async search(request: FastenCatalogSearchRequest): Promise<FastenCatalogSearchResponse['data']> {
    const res = await this.client.post<FastenCatalogSearchResponse>(
      '/bridge/catalog/search',
      request,
      {},
      false,
    )

    if (!res.success)
      throw new FastenApiError('Failed to search catalog', 500, 'CATALOG_SEARCH_FAILED', res)

    return res.data
  }

  /**
   * Get branding & metadata information for a specific healthcare institution
   */
  async get(request: FastenCatalogGetRequest): Promise<FastenCatalogEntry> {
    if (!request.brandId && !request.portalId) {
      throw new FastenApiError(
        'Either brandId or portalId is required',
        400,
        'MISSING_REQUIRED_PARAM',
      )
    }

    // Build endpoint with query parameters
    const queryParams = new URLSearchParams()
    if (request.brandId) {
      queryParams.set('brand_id', request.brandId)
    }
    if (request.portalId) {
      queryParams.set('portal_id', request.portalId)
    }

    const endpoint = `/bridge/catalog?${queryParams.toString()}`
    const res = await this.client.get<FastenCatalogGetResponse>(endpoint, {}, false)

    if (!res.success) {
      throw new FastenApiError('Failed to get catalog entry', 500, 'CATALOG_GET_FAILED', res)
    }

    return res.data
  }
}
