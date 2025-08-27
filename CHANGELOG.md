# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added
- Initial release of the Fasten Health JavaScript SDK
- TypeScript support with comprehensive type definitions
- Catalog endpoints for healthcare provider management
- Export endpoints for health record exports
- Organization endpoints for organization management
- Connection flow utilities for patient onboarding
- Automatic retry logic with exponential backoff
- Rate limiting handling with configurable retry attempts
- Comprehensive error handling with specific error types
- Modern build system with ESM and CJS support
- Full test coverage and CI/CD pipelines

### Features
- `FastenApi` main SDK class with modular endpoint organization
- `buildInitiateConnectionUrl()` for generating provider connection URLs
- `brandLogoImage()` utility for brand logo URLs
- Configurable base URL, timeout, and retry settings
- Support for both test and live API environments
- Tree-shakable exports for optimal bundle sizes

### Documentation
- Complete README with usage examples
- API reference documentation
- TypeScript type definitions
- Contributing guidelines
