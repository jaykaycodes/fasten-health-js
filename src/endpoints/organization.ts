import type { FastenHttpClient } from '../client.http'
import { FastenApiError } from '../errors'

// Organization Connection Types
export interface FastenOrganizationConnection {
  org_connection_id: string
  org_id: string
  catalog_brand_id: string
  catalog_portal_id: string
  catalog_endpoint_id: string
  platform_type: string
  api_mode: string
  status: string
}

export interface FastenOrganizationConnectionResponse {
  success: boolean
  data: FastenOrganizationConnection
}

// Organization Types
export interface FastenOrganization {
  id: string
  name: string
  logo_uri: string
  privacy_policy_uri: string
  website_uri: string
  plan: string
  status: string
}

export interface FastenOrganizationResponse {
  success: boolean
  data: FastenOrganization
}

/**
 * Organization API endpoints for managing organization and connection information
 */
export class OrganizationEndpoints {
  constructor(private readonly client: FastenHttpClient) {}

  /**
   * Get information about your organization
   * Used for displaying branding information in the Stitch.js popup widget
   */
  async get(): Promise<FastenOrganization> {
    const res = await this.client.get<FastenOrganizationResponse>('/bridge/org', {}, false)

    if (!res.success) {
      throw new FastenApiError('Failed to get organization', 500, 'ORGANIZATION_GET_FAILED', res)
    }

    return res.data
  }

  /**
   * Get organization connection information and status
   */
  async getConnection(orgConnectionId: string): Promise<FastenOrganizationConnection> {
    const endpoint = `/bridge/org_connection/${orgConnectionId}`
    const res = await this.client.get<FastenOrganizationConnectionResponse>(endpoint, {}, true)

    if (!res.success) {
      throw new FastenApiError(
        'Failed to get organization connection',
        500,
        'ORG_CONNECTION_GET_FAILED',
        res,
      )
    }

    return res.data
  }
}
