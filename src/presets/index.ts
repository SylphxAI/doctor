import type { PresetConfig, PresetName, Severity } from '../types'

/**
 * Base preset - all checks with their default severity
 * Most lenient, suitable for new projects
 */
const basePreset: PresetConfig = {
	// Files - essential project files
	'files/readme': 'error',
	'files/license': 'warn',
	'files/gitignore': 'error',
	'files/changelog': 'off',
	'files/progress': 'warn',
	'files/biome-config': 'error',
	'files/turbo-config': 'warn',

	// Config - configuration validation
	'config/biome-extends': 'warn',
	'config/tsconfig-extends': 'warn',
	'config/biome-config-dep': 'error',
	'config/tsconfig-dep': 'error',
	'config/no-tsconfig-build': 'warn',

	// Package.json - metadata and scripts
	'pkg/name': 'error',
	'pkg/description': 'error',
	'pkg/repository': 'off',
	'pkg/author': 'off',
	'pkg/license-field': 'off',
	'pkg/engines': 'off',
	'pkg/keywords': 'off',
	'pkg/type-module': 'error',
	'pkg/scripts-lint': 'error',
	'pkg/scripts-format': 'error',
	'pkg/scripts-build': 'warn',
	'pkg/scripts-test': 'off',
	'pkg/scripts-typecheck': 'warn',
	'pkg/scripts-bench': 'off',
	'pkg/scripts-coverage': 'off',
	'pkg/exports': 'off',

	// Dependencies
	'deps/outdated': 'off',
	'deps/security': 'off',
	'deps/has-knip': 'off',

	// Testing
	'test/has-tests': 'off',
	'test/passes': 'off',
	'test/coverage-threshold': 'off',
	'test/no-legacy-frameworks': 'error',
	'test/no-jest-config': 'error',
	'bench/has-files': 'off',

	// Formatting (biome is mandatory)
	'format/biome-check': 'error',
	'format/biome-format': 'error',
	'format/typecheck': 'error',
	'format/biome-dep': 'error',
	'format/no-eslint': 'error', // biome is mandatory, eslint/prettier must go
	'format/eslint-config-orphan': 'error',
	'format/prettier-config-orphan': 'error',

	// Build
	'build/esm-only': 'error', // ESM only, no CJS - reduces bundle size
	'build/exports-valid': 'off',
	'build/bunup-dep': 'error',
	'build/suggest-bunup': 'error', // If using legacy bundlers, must switch to bunup

	// Runtime
	'runtime/bun-lock': 'error',
	'runtime/no-npm-lock': 'error',
	'runtime/no-yarn-lock': 'error',
	'runtime/no-pnpm-lock': 'error',
	'runtime/no-ts-node': 'error',
	'runtime/no-other-pkg-managers': 'error',

	// Docs
	'docs/vitepress': 'off',
	'docs/vercel-config': 'off',

	// Doctrine conformance — warn across all presets for now; escalate to
	// 'error' in stable once every repo carries the pointer line.
	'doctrine/pointer': 'warn',

	// CI/CD
	'ci/has-workflow': 'warn',
	'ci/publish-workflow': 'off',
	'ci/rust-workflow': 'off',

	// Hooks (split into granular checks for user override flexibility)
	'hooks/pre-commit': 'error',
	'hooks/lefthook-pre-commit': 'error',
	'hooks/lefthook-pre-push': 'error',
	'hooks/lefthook-doctor': 'error',
	'hooks/lefthook-installed': 'error',
	'hooks/lefthook-dep': 'error',
	'hooks/no-husky': 'error',
	'hooks/lefthook-prepare': 'error',
	'hooks/doctor-dep': 'error',

	// GitHub
	'github/description': 'warn',
	'github/website': 'off',
	'github/topics': 'off',

	// Monorepo
	'monorepo/root-private': 'off',
	'monorepo/workspace-protocol': 'off',
	'monorepo/workspace-star': 'off',
	'monorepo/consistent-versions': 'off',
	'monorepo/turbo-tasks': 'off',
	'monorepo/turbo-dep': 'error',
	'monorepo/packages-readme': 'off',
	'monorepo/packages-license': 'off',

	// Release (always enforced)
	'release/no-manual-version': 'error',
	'release/no-release-commit': 'error',
	'release/no-direct-publish': 'error',
	'release/bump-dep': 'warn',
	'release/no-changesets': 'error',
	'release/no-changesets-dep': 'error',

	// Branding (Sylphx ecosystem consistency)
	'branding/header': 'warn',
	'branding/footer': 'warn',
	'branding/version-badge': 'warn',
	'branding/downloads-badge': 'warn',
	'branding/stars-badge': 'warn',
	'branding/license-badge': 'warn',
	'branding/ci-badge': 'warn',
	'branding/coverage-badge': 'warn',
	'branding/typescript-badge': 'warn',
	'branding/package-links': 'warn',
	'branding/packages': 'warn',

	// Rust
	'rust/has-cargo': 'off',
	'rust/edition': 'off',
	'rust/has-rustfmt': 'off',
	'rust/has-clippy': 'off',
	'rust/has-tests': 'off',
	'rust/deny': 'off',
	'rust/cargo-lock': 'off',

	// Database migrations
	'db/has-migrations': 'off',
	'db/no-push-in-prod': 'off',
	'db/has-migrate-script': 'off',
	'db/config-exists': 'off',
	'db/ci-migrations': 'off',
}

/**
 * Create a preset by extending a base with overrides
 */
function extendPreset(base: PresetConfig, overrides: Partial<PresetConfig>): PresetConfig {
	return { ...base, ...overrides } as PresetConfig
}

/**
 * Init preset - for new projects just getting started
 * Based on basePreset with minimal requirements
 */
const initPreset: PresetConfig = basePreset

/**
 * Dev preset - for active development
 * Stricter than init, enables more checks
 */
const devPreset: PresetConfig = extendPreset(basePreset, {
	// Files - stricter
	'files/license': 'error',
	'files/changelog': 'warn',
	'files/progress': 'error',
	'files/turbo-config': 'error',

	// Config - require shared configs
	'config/biome-extends': 'error',
	'config/tsconfig-extends': 'error',

	// Package.json - more complete metadata
	'pkg/repository': 'warn',
	'pkg/keywords': 'warn',
	'pkg/scripts-build': 'error',
	'pkg/scripts-test': 'warn',
	'pkg/scripts-typecheck': 'error',
	'pkg/exports': 'warn',

	// Dependencies - monitor health
	'deps/outdated': 'warn',
	'deps/security': 'warn',

	// Testing - require tests
	'test/has-tests': 'warn',
	'test/passes': 'error',

	// Build
	'build/exports-valid': 'warn',

	// CI/CD - require automation
	'ci/has-workflow': 'error',
	'ci/publish-workflow': 'warn',

	// GitHub - better discoverability
	'github/description': 'error',
	'github/website': 'warn',
	'github/topics': 'warn',

	// Monorepo - proper structure
	'monorepo/root-private': 'error',
	'monorepo/workspace-protocol': 'warn',
	'monorepo/workspace-star': 'warn',
	'monorepo/consistent-versions': 'warn',
	'monorepo/turbo-tasks': 'error',
	'monorepo/packages-readme': 'warn',
	'monorepo/packages-license': 'warn',

	// Database - enable if migration tool detected
	'db/has-migrations': 'warn',
	'db/no-push-in-prod': 'error',
	'db/has-migrate-script': 'warn',
	'db/config-exists': 'error',
	'db/ci-migrations': 'info',
})

/**
 * Stable preset - for production-ready projects
 * Strictest level, all best practices enforced
 */
const stablePreset: PresetConfig = extendPreset(devPreset, {
	// Files - all required
	'files/changelog': 'error',

	// Package.json - complete metadata
	'pkg/repository': 'error',
	'pkg/keywords': 'error',
	'pkg/scripts-test': 'error',
	'pkg/scripts-bench': 'warn',
	'pkg/scripts-coverage': 'error',
	'pkg/exports': 'error',

	// Dependencies - strict
	'deps/outdated': 'error',
	'deps/security': 'error',

	// Testing - comprehensive
	'test/has-tests': 'error',
	'test/coverage-threshold': 'error',
	'bench/has-files': 'warn',

	// Build
	'build/exports-valid': 'error',

	// Docs - require documentation
	'docs/vitepress': 'warn',
	'docs/vercel-config': 'warn',

	// CI/CD
	'ci/publish-workflow': 'error',

	// GitHub - complete presence
	'github/website': 'error',
	'github/topics': 'error',

	// Monorepo - strict consistency
	'monorepo/workspace-protocol': 'error',
	'monorepo/consistent-versions': 'error',
	'monorepo/packages-readme': 'error',
	'monorepo/packages-license': 'error',

	// Database - strict migration enforcement
	'db/has-migrations': 'error',
	'db/has-migrate-script': 'error',
	'db/ci-migrations': 'warn',
})

/**
 * All presets
 */
export const presets: Record<PresetName, PresetConfig> = {
	init: initPreset,
	dev: devPreset,
	stable: stablePreset,
}

/**
 * Get a preset by name
 */
export function getPreset(name: PresetName): PresetConfig {
	return presets[name]
}

/**
 * Match a check name against a pattern (supports wildcards like 'rust/*')
 */
function matchPattern(checkName: string, pattern: string): boolean {
	if (pattern === checkName) return true
	if (pattern.endsWith('/*')) {
		const prefix = pattern.slice(0, -1) // 'rust/*' -> 'rust/'
		return checkName.startsWith(prefix)
	}
	return false
}

/**
 * Get severity for a check, with optional overrides
 * Supports wildcard patterns like 'rust/*' in overrides
 */
export function getSeverity(
	checkName: string,
	preset: PresetName,
	overrides?: Partial<Record<string, Severity>>
): Severity {
	const presetConfig = getPreset(preset)

	// Check overrides first (exact match, then wildcard)
	if (overrides) {
		// Exact match takes priority
		if (checkName in overrides) {
			return overrides[checkName] as Severity
		}
		// Then check wildcard patterns
		for (const [pattern, severity] of Object.entries(overrides)) {
			if (pattern.includes('*') && matchPattern(checkName, pattern)) {
				return severity as Severity
			}
		}
	}

	// Then check preset config (exact match, then wildcard)
	if (checkName in presetConfig) {
		return presetConfig[checkName] as Severity
	}
	for (const [pattern, severity] of Object.entries(presetConfig)) {
		if (pattern.includes('*') && matchPattern(checkName, pattern)) {
			return severity as Severity
		}
	}

	return 'off'
}

/**
 * Get the next preset level (for upgrade suggestions)
 */
export function getNextPreset(current: PresetName): PresetName | null {
	const levels: PresetName[] = ['init', 'dev', 'stable']
	const index = levels.indexOf(current)
	if (index >= levels.length - 1) return null
	return levels[index + 1] as PresetName
}
