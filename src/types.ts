// Shared types that don't belong to specific endpoints
export type FastenApiMode = 'live' | 'test'

export interface FastenInitiateConnectionRequest {
  endpointId: string
  brandId: string
  portalId: string
  redirectUri: string
  reconnectOrgConnectionId?: string
  externalId?: string
  externalState?: string
}
