// NOTE: See https://docs.connect.fastenhealth.com/stitch/v3/webcomponent#widget-complete for event details

import type { FastenApiMode } from './types'

export interface StitchWidgetCompleteConnection {
  org_connection_id: string
  endpoint_id: string
  brand_id: string
  portal_id: string
  connection_status: 'authorized' | 'rejected'
  platform_type: string
  request_id?: string
}

export interface StitchWidgetCompleteEvent {
  api_mode: FastenApiMode
  event_type: 'widget.complete'
  data: StitchWidgetCompleteConnection[]
}

export interface StitchConnectionPendingEvent {
  api_mode: FastenApiMode
  event_type: 'patient.connection_pending'
  data: {
    public_id: string
    brand_id: string
    portal_id: string
    endpoint_id: string
    org_connection_id?: string
    external_id?: string
    external_state?: string
  }
}

export interface StitchConnectionSuccessEvent {
  api_mode: FastenApiMode
  event_type: 'patient.connection_success'
  data: {
    org_connection_id: string
    endpoint_id: string
    brand_id: string
    portal_id: string
    connection_status: string
    platform_type: string
    request_id?: string
  }
}

export interface StitchConnectionFailedEvent {
  api_mode: FastenApiMode
  event_type: 'patient.connection_failed'
  data: {
    endpoint_id: string
    brand_id: string
    portal_id: string
    connection_status?: string
    platform_type?: string
    request_id: string
    error: string
    error_description: string
    error_uri?: string
  }
}

export interface StitchSearchQueryEvent {
  api_mode: FastenApiMode
  event_type: 'search.query'
  data: {
    query: string
    timestamp: number
    filter?: {
      locations?: string[]
    }
    results?: {
      total: number
    }
    external_id?: string
  }
}

// Discriminated union of all possible Stitch events
export type StitchEvent =
  | StitchWidgetCompleteEvent
  | StitchConnectionPendingEvent
  | StitchConnectionSuccessEvent
  | StitchConnectionFailedEvent
  | StitchSearchQueryEvent
