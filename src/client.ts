import { FastenHttpClient } from './client.http'
import { CatalogEndpoints, ExportEndpoints, OrganizationEndpoints } from './endpoints'
import type { FastenApiMode, FastenInitiateConnectionRequest } from './types'

export interface FastenApiConfig {
  baseUrl?: string
  publicKey: string
  privateKey?: string
  apiMode: FastenApiMode
  timeout?: number
  retryAttempts?: number
}

/**
 * Fasten Health Connect API SDK
 *
 * A comprehensive TypeScript SDK for interacting with the Fasten Health Connect API.
 * Provides type-safe methods for managing patient connections and health record exports.
 *
 * @see https://docs.connect.fastenhealth.com/api-reference
 */
export class FastenApi {
  private readonly client: FastenHttpClient

  // Endpoint modules
  public readonly catalog: CatalogEndpoints
  public readonly exports: ExportEndpoints
  public readonly organization: OrganizationEndpoints

  constructor(config: FastenApiConfig) {
    this.client = new FastenHttpClient(config)

    // Initialize endpoint modules
    this.catalog = new CatalogEndpoints(this.client)
    this.exports = new ExportEndpoints(this.client)
    this.organization = new OrganizationEndpoints(this.client)
  }

  /**
   * Initiate a connection to a healthcare provider
   * This will generate a state value and redirect the user to their healthcare provider's portal
   *
   * @param request - Connection parameters
   * @returns URL to redirect the user to for authentication
   */
  buildInitiateConnectionUrl(request: FastenInitiateConnectionRequest): string {
    const queryParams = new URLSearchParams({
      public_id: this.client.publicKey,
      endpoint_id: request.endpointId,
      brand_id: request.brandId,
      portal_id: request.portalId,
      redirect_uri: request.redirectUri,
    })

    // Add optional parameters
    if (request.reconnectOrgConnectionId) {
      queryParams.set('reconnect_org_connection_id', request.reconnectOrgConnectionId)
    }
    if (request.externalId) {
      queryParams.set('external_id', request.externalId)
    }
    if (request.externalState) {
      queryParams.set('external_state', request.externalState)
    }

    return `${this.client.baseURL}/bridge/connect?${queryParams.toString()}`
  }
}
