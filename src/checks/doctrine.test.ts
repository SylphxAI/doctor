import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { CheckContext } from '../types'
import { doctrineModule } from './doctrine'

const pointerCheck = doctrineModule.checks.find((c) => c.name === 'doctrine/pointer')

function ctxFor(cwd: string, overrides: Partial<CheckContext> = {}): CheckContext {
	return {
		cwd,
		packageJson: { name: 'test-pkg', version: '1.0.0' },
		severity: 'warn',
		isMonorepo: false,
		workspacePackages: [],
		workspacePatterns: [],
		projectType: 'library',
		isSharedConfigSource: false,
		...overrides,
	}
}

const POINTER_LINE =
	'> Engineering doctrine: https://github.com/SylphxAI/doctrine — read AGENTS.md, PRINCIPLES.md, ADR.md.'

describe('doctrine/pointer', () => {
	let dir: string

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), 'doctrine-test-'))
	})
	afterEach(() => {
		rmSync(dir, { recursive: true, force: true })
	})

	test('passes when CLAUDE.md links to the doctrine', async () => {
		writeFileSync(join(dir, 'CLAUDE.md'), `# Project\n\n${POINTER_LINE}\n`)
		const result = await pointerCheck?.run(ctxFor(dir))
		expect(result?.passed).toBe(true)
		expect(result?.message).toContain('CLAUDE.md')
	})

	test('passes when AGENTS.md links to the doctrine', async () => {
		writeFileSync(join(dir, 'AGENTS.md'), `Pointer: github.com/SylphxAI/doctrine\n`)
		const result = await pointerCheck?.run(ctxFor(dir))
		expect(result?.passed).toBe(true)
	})

	test('warns when files exist but carry no pointer', async () => {
		writeFileSync(join(dir, 'CLAUDE.md'), '# Project\n\nNo doctrine here.\n')
		const result = await pointerCheck?.run(ctxFor(dir))
		expect(result?.passed).toBe(false)
		expect(result?.severity).toBe('warn')
		expect(result?.hint).toContain('SylphxAI/doctrine')
	})

	test('warns when neither CLAUDE.md nor AGENTS.md exists', async () => {
		const result = await pointerCheck?.run(ctxFor(dir))
		expect(result?.passed).toBe(false)
		expect(result?.severity).toBe('warn')
		expect(result?.message).toContain('neither exists')
	})

	test('skips sub-packages (pointer lives at the repo root)', async () => {
		const result = await pointerCheck?.run(ctxFor(join(dir, 'packages', 'sub'), { workspaceRoot: dir }))
		expect(result?.skipped).toBe(true)
		expect(result?.passed).toBe(true)
	})
})
