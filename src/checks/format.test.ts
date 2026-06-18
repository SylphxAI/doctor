import { describe, expect, test } from 'bun:test'
import { formatModule } from './format'

describe('formatModule', () => {
	test('keeps typecheck in the fast precommit contract', () => {
		const check = formatModule.checks.find((candidate) => candidate.name === 'format/typecheck')

		expect(check).toBeDefined()
		expect(check?.hooks).toEqual(['precommit'])
		expect(check?.fixable).toBe(false)
	})
})
