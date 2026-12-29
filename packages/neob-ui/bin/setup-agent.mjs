#!/usr/bin/env node
import console from 'node:console';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const startMarker = '<!-- neob:instructions:start -->';
const endMarker = '<!-- neob:instructions:end -->';
const skillName = 'build-ui-with-neob';
const skillMarker = '<!-- Installed by neob-agent-setup. -->';

/** @param {string} current @param {string} instructions */
export function updateInstructions(current, instructions) {
	const start = current.indexOf(startMarker);
	const end = current.indexOf(endMarker);
	const block = `${startMarker}\n${instructions.trim()}\n${endMarker}`;
	if (start === -1 && end === -1) return `${current}${current && !current.endsWith('\n') ? '\n' : ''}${current ? '\n' : ''}${block}\n`;
	if (
		start === -1 ||
		end < start ||
		current.includes(startMarker, start + startMarker.length) ||
		current.includes(endMarker, end + endMarker.length)
	) {
		throw new Error('Cannot update ambiguous neob instruction markers. Repair the marked block and run setup again.');
	}
	return `${current.slice(0, start)}${block}${current.slice(end + endMarker.length)}`;
}

/** @param {string} projectRoot @param {{ check?: boolean }} [options] */
export function setupAgent(projectRoot, { check = false } = {}) {
	const instructionsFile = path.join(projectRoot, 'AGENTS.md');
	const skillDirectory = path.join(projectRoot, '.agents/skills', skillName);
	const skillFile = path.join(skillDirectory, 'SKILL.md');
	const currentInstructions = existsSync(instructionsFile) ? readFileSync(instructionsFile, 'utf8') : '';
	const currentSkill = existsSync(skillFile) ? readFileSync(skillFile, 'utf8') : '';
	if (currentSkill && !currentSkill.includes(skillMarker)) {
		throw new Error(`A custom skill already exists at ${skillFile}. Keep it or move it before running setup.`);
	}
	// The installed copy routes to the dependency so upgrades cannot leave copied API guidance behind.
	const skill = `---
name: ${skillName}
description: Build or review React UI in projects using neob. Select existing library components before adding custom controls, interactions, or styling.
---

${skillMarker}

Locate the neob dependency used by the application being edited
(@joyful.tools/neob on npm or @joyful-tools/neob on GitHub Packages).
Read and follow that installed package's skills/build-ui-with-neob/SKILL.md.
Use its COMPONENTS.md, USAGE.md, examples, and declarations as the reference.
Resolve the package from that workspace when several versions are installed.
If the dependency is missing, report that before applying this workflow.
`;
	const instructions = updateInstructions(
		currentInstructions,
		readFileSync(path.join(packageRoot, 'agents/project-instructions.md'), 'utf8'),
	);
	if (check) {
		if (instructions !== currentInstructions || skill !== currentSkill)
			throw new Error('neob agent setup is missing or stale. Run pnpm exec neob-agent-setup.');
		return;
	}
	mkdirSync(projectRoot, { recursive: true });
	mkdirSync(skillDirectory, { recursive: true });
	writeFileSync(instructionsFile, instructions);
	writeFileSync(skillFile, skill);
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
	const args = process.argv.slice(2);
	if (args.some((argument) => argument !== '--check' && argument !== '--help')) throw new Error('Usage: neob-agent-setup [--check]');
	if (args.includes('--help')) {
		console.log(
			'Run from a consuming project to add neob guidance to AGENTS.md and .agents/skills. Use --check to verify without writing.',
		);
	} else {
		setupAgent(process.cwd(), { check: args.includes('--check') });
		console.log(
			args.includes('--check') ? 'neob agent guidance is current.' : 'Added neob project guidance and the build-ui-with-neob skill.',
		);
	}
}
