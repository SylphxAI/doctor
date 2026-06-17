import { join } from 'node:path'
import { fileExists, readFile } from '../utils/fs'
import type { CheckModule } from './define'
import { defineCheckModule } from './define'

// The org doctrine SSOT every repo must point to.
const DOCTRINE_SLUG = 'SylphxAI/doctrine'
const DOCTRINE_REF = /SylphxAI\/doctrine/i

// The agent-instruction files the doctrine README mandates carry the pointer.
const POINTER_FILES = ['CLAUDE.md', 'AGENTS.md'] as const

const POINTER_HINT = `Add one line to CLAUDE.md or AGENTS.md at the repo root:

> Engineering doctrine (overrides defaults): https://github.com/SylphxAI/doctrine — read AGENTS.md, PRINCIPLES.md, and ADR.md; load standards/*.md when triggered.

The doctrine is the single source of truth for how every Sylphx repo builds
(numbering, doc/spec/ADR altitudes, Effect/TS stack, delivery). A repo without
the pointer lets agents fall back to tool defaults — the divergence this check
exists to stop.`

export const doctrineModule: CheckModule = defineCheckModule(
	{
		category: 'doctrine',
		label: '📜 Doctrine',
		description: 'Conformance to the SylphxAI engineering doctrine SSOT',
	},
	[
		{
			name: 'pointer',
			description:
				'CLAUDE.md or AGENTS.md links to the SylphxAI/doctrine SSOT (overrides tool defaults)',
			fixable: false,
			check(ctx) {
				// Repo-root concern only — never flag sub-packages in a monorepo.
				if (ctx.workspaceRoot && ctx.workspaceRoot !== ctx.cwd) {
					return {
						passed: true,
						message: 'Sub-package (doctrine pointer lives at root)',
						skipped: true,
					}
				}

				const present = POINTER_FILES.filter((f) => fileExists(join(ctx.cwd, f)))
				const linked = present.find((f) => DOCTRINE_REF.test(readFile(join(ctx.cwd, f)) ?? ''))

				if (linked) {
					return { passed: true, message: `${linked} points to ${DOCTRINE_SLUG}` }
				}

				// Rollout severity: warn, not error. Every repo lacks this today
				// (including platform and doctor itself), so a hard gate would
				// break all of them at once — ship the slice, then escalate to
				// 'error' via preset/config once the pointer line is in place.
				const where =
					present.length > 0 ? present.join(' / ') : 'CLAUDE.md / AGENTS.md (neither exists)'
				return {
					passed: false,
					severity: 'warn',
					message: `No doctrine pointer found in ${where}`,
					hint: POINTER_HINT,
				}
			},
		},
	]
)
