# Fasten Health JavaScript SDK

[![npm version](https://badge.fury.io/js/fasten-health-js.svg)](https://badge.fury.io/js/fasten-health-js)
[![CI](https://github.com/fastenhealth/fasten-health-js/workflows/CI/badge.svg)](https://github.com/fastenhealth/fasten-health-js/actions)
[![TypeScript](https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1.svg)](http://www.typescriptlang.org/)

A comprehensive TypeScript SDK for interacting with the [Fasten Health Connect API](https://docs.connect.fastenhealth.com/api-reference). Provides type-safe methods for managing patient connections and health record exports.

## Features

- 🔐 **Type-safe**: Full TypeScript support with comprehensive type definitions
- 🚀 **Modern**: Built with ES2022+ features and modern JavaScript tooling
- 🔄 **Retry Logic**: Automatic retry with exponential backoff for failed requests
- ⚡ **Rate Limiting**: Built-in rate limit handling with automatic retries
- 🛡️ **Error Handling**: Comprehensive error types for better debugging
- 📦 **Tree Shakable**: Optimized bundle size with ESM and CJS support
- 🌐 **Universal**: Works in Node.js and browser environments
- 🪶 **Zero Dependencies**: No runtime dependencies for minimal bundle size

## Installation

```bash
npm install fasten-health-js
```

## Quick Start

```typescript
import { FastenApi } from 'fasten-health-js'

// Initialize the SDK
const fasten = new FastenApi({
  publicKey: 'your-public-key',
  privateKey: 'your-private-key', // Optional for some endpoints
  apiMode: 'test', // or 'live'
})

// Get healthcare provider catalog
const providers = await fasten.catalog.list()

// Build connection URL for a healthcare provider
const connectionUrl = fasten.buildInitiateConnectionUrl({
  endpointId: 'epic',
  brandId: 'brand123',
  portalId: 'portal456',
  redirectUri: 'https://yourapp.com/callback',
})

// Get exports for an organization
const exports = await fasten.exports.list('org-123')
```

## Configuration

### API Configuration

```typescript
interface FastenApiConfig {
  baseUrl?: string // Default: 'https://api.connect.fastenhealth.com/v1'
  publicKey: string // Required
  privateKey?: string // Required for authenticated endpoints
  apiMode: 'live' | 'test' // API environment
  timeout?: number // Request timeout in ms (default: 30000)
  retryAttempts?: number // Retry attempts (default: 3)
}
```

### Environment Setup

For different environments:

```typescript
// Test environment
const fastenTest = new FastenApi({
  publicKey: process.env.FASTEN_PUBLIC_KEY_TEST!,
  privateKey: process.env.FASTEN_PRIVATE_KEY_TEST!,
  apiMode: 'test',
})

// Production environment
const fastenLive = new FastenApi({
  publicKey: process.env.FASTEN_PUBLIC_KEY_LIVE!,
  privateKey: process.env.FASTEN_PRIVATE_KEY_LIVE!,
  apiMode: 'live',
})
```

## API Reference

### Catalog Endpoints

```typescript
// Get list of healthcare providers
const providers = await fasten.catalog.list()

// Search providers by name
const searchResults = await fasten.catalog.search('Kaiser')

// Get provider details
const provider = await fasten.catalog.get('provider-id')
```

### Export Endpoints

```typescript
// List exports for an organization
const exports = await fasten.exports.list('org-id')

// Get specific export
const exportData = await fasten.exports.get('export-id')

// Create new export
const newExport = await fasten.exports.create({
  organizationId: 'org-id',
  format: 'fhir',
  // ... other options
})
```

### Organization Endpoints

```typescript
// Get organization details
const org = await fasten.organization.get('org-id')

// List organization connections
const connections = await fasten.organization.connections('org-id')

// Update organization settings
const updated = await fasten.organization.update('org-id', {
  name: 'New Organization Name',
  // ... other fields
})
```

### Connection Flow

```typescript
// 1. Build the connection URL
const connectionUrl = fasten.buildInitiateConnectionUrl({
  endpointId: 'epic',
  brandId: 'brand-123',
  portalId: 'portal-456',
  redirectUri: 'https://yourapp.com/callback',
  externalId: 'user-123', // Optional: your internal user ID
  externalState: 'additional-data', // Optional: custom state data
})

// 2. Redirect user to connectionUrl
window.location.href = connectionUrl

// 3. Handle the callback at your redirectUri
// The user will be redirected back with connection details
```

## Error Handling

The SDK provides specific error types for better error handling:

```typescript
import { FastenApiError, FastenAuthError, FastenRateLimitError } from 'fasten-health-js'

try {
  const result = await fasten.catalog.list()
} catch (error) {
  if (error instanceof FastenAuthError) {
    console.error('Authentication failed:', error.message)
  } else if (error instanceof FastenRateLimitError) {
    console.error('Rate limited. Retry after:', error.retryAfter, 'seconds')
  } else if (error instanceof FastenApiError) {
    console.error('API error:', error.message, 'Status:', error.status)
  } else {
    console.error('Unexpected error:', error)
  }
}
```

## Utilities

### Webhook Handling

```typescript
import { validateWebhookEvent, isWebhookEvent, type WebhookEvent } from 'fasten-health-js'

// Validate webhook payload (throws error if invalid)
try {
  const event = validateWebhookEvent(req.body)

  switch (event.type) {
    case 'patient.ehi_export_success':
      console.log('Export completed:', event.data.download_link)
      break
    case 'patient.connection_success':
      console.log('Patient connected:', event.data.org_connection_id)
      break
    // ... handle other event types
  }
} catch (error) {
  console.error('Invalid webhook payload:', error.message)
}

// Or use type guard for non-throwing validation
if (isWebhookEvent(req.body)) {
  const event: WebhookEvent = req.body
  // Handle validated event
}
```

### Brand Logo Images

```typescript
import { brandLogoImage } from 'fasten-health-js'

// Get brand logo URL
const logoUrl = brandLogoImage('brand-123')
// Returns: https://cdn.fastenhealth.com/logos/sources/brand-123.png
```

## TypeScript Support

This package is written in TypeScript and includes comprehensive type definitions. All API responses, request parameters, and configuration options are fully typed.

```typescript
import type {
  FastenApiConfig,
  FastenApiMode,
  FastenInitiateConnectionRequest,
} from 'fasten-health-js'
```

## Development

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Clone the repository
git clone https://github.com/fastenhealth/fasten-health-js.git
cd fasten-health-js

# Install dependencies
npm install

# Build the package
npm run build

# Run tests
npm test

# Start development mode
npm run dev
```

### Scripts

- `npm run build` - Build the package for production
- `npm run dev` - Start development mode with file watching
- `npm run test` - Run the test suite
- `npm run lint` - Lint the codebase
- `npm run format` - Format code with Prettier
- `npm run typecheck` - Run TypeScript type checking

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and add tests
4. Run the test suite: `npm test`
5. Commit your changes: `git commit -am 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- 📖 [API Documentation](https://docs.connect.fastenhealth.com/api-reference)
- 🐛 [Issue Tracker](https://github.com/fastenhealth/fasten-health-js/issues)
- 💬 [Discussions](https://github.com/fastenhealth/fasten-health-js/discussions)

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed history of changes.
