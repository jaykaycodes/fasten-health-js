// Base webhook event types
export type WebhookEventType =
  | 'patient.ehi_export_success'
  | 'patient.ehi_export_failure'
  | 'webhook.test'
  | 'patient.connection_success'
  | 'patient.authorization_revoked'

export type ApiMode = 'test' | 'live'

export interface BaseEvent {
  api_mode: ApiMode
  date: string
  id: string
}

// Patient EHI Export Success
export interface PatientEhiExportSuccessData {
  download_link: string
  org_connection_id: string
  task_id: string
  org_id: string
  stats: Record<string, unknown> // NOTE: stats is an object with at least total_resources, but may contain more
}

export interface PatientEhiExportSuccessEvent extends BaseEvent {
  type: 'patient.ehi_export_success'
  data: PatientEhiExportSuccessData
}

// Patient EHI Export Failure
export interface PatientEhiExportFailedData {
  failure_reason:
    | 'token_refresh_failure'
    | 'resource_patient_failure'
    | 'resource_invalid_content'
    | 'suppressed_please_contact'
  org_connection_id: string
  task_id: string
  org_id: string
}

export interface PatientEhiExportFailedEvent extends BaseEvent {
  type: 'patient.ehi_export_failure'
  data: PatientEhiExportFailedData
}

// Webhook Test
export interface WebhookTestData {
  hello: string
  random: string
}

export interface WebhookTestEvent extends BaseEvent {
  type: 'webhook.test'
  data: WebhookTestData
}

// Patient Connection Success
export interface PatientConnectionSuccessData {
  org_connection_id: string
  endpoint_id: string
  brand_id: string
  portal_id: string
  connection_status: 'authorized' | 'rejected'
  platform_type: string
  request_id: string
  external_id?: string
  external_state: string
}

export interface PatientConnectionSuccessEvent extends BaseEvent {
  type: 'patient.connection_success'
  data: PatientConnectionSuccessData
}

// Patient Authorization Revoked
export interface PatientAuthorizationRevokedData {
  org_connection_id: string
  endpoint_id: string
  brand_id: string
  portal_id: string
  connection_status: 'authorized' | 'rejected'
  platform_type: string
}

export interface PatientAuthorizationRevokedEvent extends BaseEvent {
  type: 'patient.authorization_revoked'
  data: PatientAuthorizationRevokedData
}

// Discriminated union for all webhook events
export type WebhookEvent =
  | PatientEhiExportSuccessEvent
  | PatientEhiExportFailedEvent
  | WebhookTestEvent
  | PatientConnectionSuccessEvent
  | PatientAuthorizationRevokedEvent

/**
 * Simple validation to check if payload has the basic webhook event structure
 *
 * @param payload - The raw webhook payload
 * @returns True if payload has basic webhook structure
 */
export function isWebhookEvent(payload: unknown): payload is WebhookEvent {
  if (!payload || typeof payload !== 'object') return false

  const event = payload as Record<string, unknown>

  return (
    typeof event.api_mode === 'string' &&
    (event.api_mode === 'test' || event.api_mode === 'live') &&
    typeof event.date === 'string' &&
    typeof event.id === 'string' &&
    typeof event.type === 'string' &&
    typeof event.data === 'object' &&
    event.data !== null
  )
}

/**
 * Validate and parse a webhook event from Fasten
 * Throws an error if the payload is invalid
 *
 * @param payload - The raw webhook payload
 * @returns Parsed webhook event
 */
export function validateWebhookEvent(payload: unknown): WebhookEvent {
  if (!isWebhookEvent(payload)) {
    throw new Error('Invalid webhook event payload')
  }

  return payload
}
