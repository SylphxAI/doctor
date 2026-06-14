import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { CheckContext, PackageJson } from '../types'
import { ciModule } from './ci'
import type { CheckModule } from './define'
import { releaseModule } from './release'

const fixtures: string[] = []

function findCheck(module: CheckModule, name: string) {
	const check = module.checks.find((candidate) => candidate.name === name)
	if (!check) throw new Error(`Missing check: ${name}`)
	return check
}

function writeFixture(options: { packageJson?: PackageJson; releaseWorkflow?: string; changesetsConfig?: boolean }) {
	const cwd = mkdtempSync(join(tmpdir(), 'doctor-release-'))
	fixtures.push(cwd)

	const packageJson: PackageJson = options.packageJson ?? {
		name: 'fixture',
		version: '1.0.0',
	}

	writeFileSync(join(cwd, 'package.json'), `${JSON.stringify(packageJson, null, 2)}\n`)

	if (options.releaseWorkflow) {
		const workflowDir = join(cwd, '.github', 'workflows')
		mkdirSync(workflowDir, { recursive: true })
		writeFileSync(join(workflowDir, 'release.yml'), options.releaseWorkflow)
	}

	if (options.changesetsConfig) {
		const changesetDir = join(cwd, '.changeset')
		mkdirSync(changesetDir, { recursive: true })
		writeFileSync(
			join(changesetDir, 'config.json'),
			`${JSON.stringify({ changelog: false, access: 'public', baseBranch: 'main' }, null, 2)}\n`
		)
	}

	return { cwd, packageJson }
}

function createContext(cwd: string, packageJson: PackageJson): CheckContext {
	return {
		cwd,
		packageJson,
		severity: 'error',
		isMonorepo: false,
		workspacePackages: [],
		workspacePatterns: [],
		projectType: 'library',
		isSharedConfigSource: false,
	}
}

afterEach(() => {
	for (const fixture of fixtures.splice(0)) {
		rmSync(fixture, { recursive: true, force: true })
	}
})

const changesetsWorkflow = `name: Release
jobs:
  release:
    steps:
      - uses: changesets/action@v1
        with:
          version: bun changeset version
          publish: bun run release
`

const sharedBumpWorkflow = `name: Release
jobs:
  release:
    uses: SylphxAI/.github/.github/workflows/release.yml@main
    secrets: inherit
`

describe('release workflow policy', () => {
	test('ci/publish-workflow accepts Changesets release workflows', async () => {
		const { cwd, packageJson } = writeFixture({ releaseWorkflow: changesetsWorkflow })
		const result = await findCheck(ciModule, 'ci/publish-workflow').run(createContext(cwd, packageJson))

		expect(result.passed).toBe(true)
		expect(result.message).toContain('Changesets')
	})

	test('ci/publish-workflow keeps accepting the shared release workflow', async () => {
		const { cwd, packageJson } = writeFixture({ releaseWorkflow: sharedBumpWorkflow })
		const result = await findCheck(ciModule, 'ci/publish-workflow').run(createContext(cwd, packageJson))

		expect(result.passed).toBe(true)
		expect(result.message).toContain('shared release workflow')
	})

	test('release/bump-dep requires Changesets CLI for Changesets workflows', async () => {
		const { cwd, packageJson } = writeFixture({
			releaseWorkflow: changesetsWorkflow,
			packageJson: {
				name: 'fixture',
				version: '1.0.0',
				devDependencies: {
					'@changesets/cli': '^2.31.0',
				},
			},
		})
		const result = await findCheck(releaseModule, 'release/bump-dep').run(createContext(cwd, packageJson))

		expect(result.passed).toBe(true)
		expect(result.message).toContain('@changesets/cli')
	})

	test('release/bump-dep still supports the BUMP workflow while legacy repos migrate', async () => {
		const { cwd, packageJson } = writeFixture({
			releaseWorkflow: sharedBumpWorkflow,
			packageJson: {
				name: 'fixture',
				version: '1.0.0',
				devDependencies: {
					'@sylphx/bump': '^0.6.1',
				},
			},
		})
		const result = await findCheck(releaseModule, 'release/bump-dep').run(createContext(cwd, packageJson))

		expect(result.passed).toBe(true)
		expect(result.message).toContain('@sylphx/bump')
	})

	test('release/changesets-config requires config only for Changesets workflows', async () => {
		const missingConfig = writeFixture({ releaseWorkflow: changesetsWorkflow })
		const missingResult = await findCheck(releaseModule, 'release/changesets-config').run(
			createContext(missingConfig.cwd, missingConfig.packageJson)
		)

		expect(missingResult.passed).toBe(false)
		expect(missingResult.message).toContain('.changeset/config.json')

		const withConfig = writeFixture({
			releaseWorkflow: changesetsWorkflow,
			changesetsConfig: true,
		})
		const passingResult = await findCheck(releaseModule, 'release/changesets-config').run(
			createContext(withConfig.cwd, withConfig.packageJson)
		)

		expect(passingResult.passed).toBe(true)

		const bumpFixture = writeFixture({ releaseWorkflow: sharedBumpWorkflow })
		const skippedResult = await findCheck(releaseModule, 'release/changesets-config').run(
			createContext(bumpFixture.cwd, bumpFixture.packageJson)
		)

		expect(skippedResult.passed).toBe(true)
		expect(skippedResult.skipped).toBe(true)
	})
})
