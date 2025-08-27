import type { FastenHttpClient } from '../client.http'
import { FastenApiError } from '../errors'

export const FASTEN_EXPORT_STATUS = ['processing', 'completed', 'failed'] as const
export type FastenExportStatus = (typeof FASTEN_EXPORT_STATUS)[number]

export interface FastenExportResponse {
  success: boolean
  data: {
    task_id: string
    status: 'processing' | 'completed' | 'failed'
  }
}

export interface FastenExportStatusResponse {
  success: boolean
  data: {
    task_id: string
    status: 'processing' | 'completed' | 'failed'
  }
}

/**
 * Export API endpoints for managing patient health record exports
 */
export class ExportEndpoints {
  constructor(private readonly client: FastenHttpClient) {}

  /**
   * Request a bulk export of patient health records
   */
  async request(orgConnectionId: string): Promise<FastenExportResponse['data']> {
    const res = await this.client.post<FastenExportResponse>(
      '/bridge/fhir/ehi-export',
      {
        org_connection_id: orgConnectionId,
      },
      {},
      true,
    )

    if (!res.success)
      throw new FastenApiError('Failed to request export', 500, 'EXPORT_REQUEST_FAILED', res)

    return res.data
  }

  /**
   * Get the status of an export task
   */
  async getStatus(taskId: string): Promise<FastenExportStatusResponse['data']> {
    const res = await this.client.get<FastenExportStatusResponse>(
      `/bridge/fhir/ehi-export/${taskId}`,
      {},
      true,
    )

    if (!res.success)
      throw new FastenApiError('Failed to get export status', 500, 'EXPORT_STATUS_FAILED', res)

    return res.data
  }

  /**
   * Download a file from a given URL
   * @returns the file content as a JSONL string
   */
  async downloadFile(fileUrl: string): Promise<string>
  /**
   * Download a file from a given task and file id
   * @returns the file content as a JSONL string
   */
  async downloadFile(taskId: string, fileId: string): Promise<string>
  async downloadFile(...args: any[]): Promise<string> {
    const download = async (fileUrl: string): Promise<string> => {
      const res = await this.client.raw(fileUrl)

      const file = await res.text()

      if (!res.ok) throw new FastenApiError(`Failed to download export file: ${file}`, 500)
      return file
    }

    if (args.length === 1) {
      const fileUrl = args[0]
      return download(fileUrl)
    } else {
      const taskId = args[0]
      const fileId = args[1]
      const url = `/bridge/fhir/ehi-export/${taskId}/download/${fileId}`

      const response = await this.client.raw(
        url,
        {
          method: 'GET',
          redirect: 'manual',
        },
        true,
      )

      const fileUrl = response.headers.get('location')
      if (!fileUrl) throw new FastenApiError('Expected redirect response for download URL', 500)

      return download(fileUrl)
    }
  }
}
