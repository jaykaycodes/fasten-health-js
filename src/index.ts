export * from './client'
export type * from './endpoints'
export * from './errors'
export * from './stitch'
export * from './types'
export * from './webhooks'

export const brandLogoImage = (brandId: string) =>
  `https://cdn.fastenhealth.com/logos/sources/${brandId}.png`
