import pc from 'picocolors'
import { version } from '../../package.json'
import { checklist } from './checklist-data'

export function formatReviewChecklist(): string {
	const lines: string[] = []

	// Header
	lines.push('')
	lines.push(`${pc.bold('🩺 doctor review')} ${pc.dim(`v${version}`)}`)
	lines.push('')
	lines.push(pc.bold('Project Review Checklist — Universal Edition'))
	lines.push(pc.dim('Comprehensive hints for project health — select what applies to your project'))
	lines.push('')

	// Header: How to use this checklist
	lines.push(pc.bold('━'.repeat(60)))
	lines.push('')
	lines.push(pc.bold('How to Use This Checklist'))
	lines.push('')
	lines.push(pc.cyan('This is guidance, not exhaustive. Go deeper on each topic.'))
	lines.push('')
	lines.push('  1. These items are hints — think beyond what is listed')
	lines.push('  2. Each section deserves deep analysis, not just checkbox scanning')
	lines.push('  3. Context matters — apply judgment for your specific project')
	lines.push('  4. LLM knowledge may exceed this list — use it')
	lines.push('')
	lines.push(pc.bold('━'.repeat(60)))
	lines.push('')

	// Core principles
	lines.push(pc.bold('Core Principles'))
	lines.push(pc.cyan('Correct → Resilient → Simple → Observable → Evolvable'))
	lines.push('')

	lines.push(pc.bold('Pillars'))
	const pillars = [
		'Well-typed',
		'Resilient',
		'Secure',
		'Performant',
		'Testable',
		'Observable',
		'Documented',
	]
	lines.push(pillars.map((p) => pc.green(p)).join(pc.dim(' · ')))
	lines.push('')

	// Section overview
	lines.push(
		pc.dim(
			'Sections: Philosophy (0) · Architecture (1-4) · Reliability (5-8) · Data (9-10) · Quality (11-13)'
		)
	)
	lines.push(
		pc.dim(
			'          Delivery (14-15) · Evolution (16-18) · Frontend (19-22) · Cross-cutting (23-24)'
		)
	)
	lines.push(pc.bold('━'.repeat(60)))
	lines.push('')

	// Sections
	for (const section of checklist) {
		lines.push(pc.bold(pc.blue(section.title)))
		lines.push(pc.dim(section.description))
		lines.push('')

		for (const item of section.items) {
			lines.push(`  ${pc.dim('○')} ${item.text}`)
		}

		lines.push('')
	}

	// Footer: Workflow
	lines.push(pc.bold('━'.repeat(60)))
	lines.push('')
	lines.push(pc.bold('Recommended Workflow'))
	lines.push('')
	lines.push(pc.cyan('Parallel Deep Review → Final Gate → Implement → Iterate'))
	lines.push('')
	lines.push(
		'  1. ' + pc.bold('Delegate to workers') + ' — each section reviewed in parallel, deep analysis'
	)
	lines.push('  2. ' + pc.bold('Final gate') + ' — synthesize findings, prioritize by impact')
	lines.push('  3. ' + pc.bold('Decide actions') + ' — what needs fixing, what is acceptable')
	lines.push('  4. ' + pc.bold('Delegate implementation') + ' — workers fix issues in parallel')
	lines.push('  5. ' + pc.bold('Iterate') + ' — re-review until satisfied')
	lines.push('')
	lines.push(pc.dim('Each worker should think deeply, not just check boxes.'))
	lines.push(pc.dim('Go beyond the list — your knowledge may find issues not listed here.'))
	lines.push('')
	lines.push(pc.bold('━'.repeat(60)))
	lines.push('')
	lines.push(pc.dim("Not all sections apply to every project. Skip sections that don't apply."))
	lines.push(pc.dim("Use this as hints — each project decides what's relevant."))
	lines.push('')
	lines.push(pc.dim('─'.repeat(60)))
	lines.push(pc.dim('✨ Powered by @sylphx | https://github.com/SylphxAI'))
	lines.push('')

	return lines.join('\n')
}

export function formatReviewSection(sectionId: string): string | null {
	const section = checklist.find((s) => s.id === sectionId)
	if (!section) return null

	const lines: string[] = []

	lines.push('')
	lines.push(`${pc.bold('🩺 doctor review')} ${pc.dim(`v${version}`)}`)
	lines.push('')
	lines.push(pc.bold(pc.blue(section.title)))
	lines.push(pc.dim(section.description))
	lines.push('')

	for (const item of section.items) {
		lines.push(`  ${pc.dim('○')} ${item.text}`)
	}

	lines.push('')
	lines.push(pc.dim('─'.repeat(60)))
	lines.push(pc.dim('✨ Powered by @sylphx | https://github.com/SylphxAI'))
	lines.push('')

	return lines.join('\n')
}

export function getAvailableSections(): string[] {
	return checklist.map((s) => s.id)
}
