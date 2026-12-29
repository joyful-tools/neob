import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { setupAgent, updateInstructions } from '../bin/setup-agent.mjs';

/** @type {string[]} */
const directories = [];

function project() {
	const directory = mkdtempSync(path.join(tmpdir(), 'neob agent setup '));
	directories.push(directory);
	return directory;
}

afterEach(() => {
	for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('consumer agent setup', () => {
	it('preserves project guidance and remains idempotent', () => {
		const directory = project();
		const file = path.join(directory, 'AGENTS.md');
		writeFileSync(file, '# Project\n\nKeep these rules.\n');
		setupAgent(directory);
		const installed = readFileSync(file, 'utf8');
		setupAgent(directory);
		expect(readFileSync(file, 'utf8')).toBe(installed);
		expect(installed).toContain('Keep these rules.');
		expect(installed.match(/neob:instructions:start/g)).toHaveLength(1);
		const skill = readFileSync(path.join(directory, '.agents/skills/build-ui-with-neob/SKILL.md'), 'utf8');
		expect(skill).toContain("that installed package's skills/build-ui-with-neob/SKILL.md");
		expect(() => setupAgent(directory, { check: true })).not.toThrow();
	});

	it('updates only the marked block when the packaged guidance changes', () => {
		const current = 'Before\n<!-- neob:instructions:start -->\nOld rule\n<!-- neob:instructions:end -->\nAfter\n';
		expect(updateInstructions(current, 'New rule')).toBe(
			'Before\n<!-- neob:instructions:start -->\nNew rule\n<!-- neob:instructions:end -->\nAfter\n',
		);
	});

	it('rejects partial or duplicate markers instead of overwriting unrelated guidance', () => {
		expect(() => updateInstructions('<!-- neob:instructions:start -->', 'Rule')).toThrow('ambiguous');
		expect(() => updateInstructions('<!-- neob:instructions:end -->', 'Rule')).toThrow('ambiguous');
		const block = '<!-- neob:instructions:start --><!-- neob:instructions:end -->';
		expect(() => updateInstructions(block + block, 'Rule')).toThrow('ambiguous');
	});

	it('reports missing setup without creating files', () => {
		const directory = project();
		expect(() => setupAgent(directory, { check: true })).toThrow('missing or stale');
		expect(existsSync(path.join(directory, 'AGENTS.md'))).toBe(false);
		expect(existsSync(path.join(directory, '.agents'))).toBe(false);
	});

	it('preserves a custom skill and leaves the project unchanged on conflict', () => {
		const directory = project();
		const skillDirectory = path.join(directory, '.agents/skills/build-ui-with-neob');
		mkdirSync(skillDirectory, { recursive: true });
		writeFileSync(path.join(skillDirectory, 'SKILL.md'), 'Custom workflow');
		expect(() => setupAgent(directory)).toThrow('custom skill');
		expect(existsSync(path.join(directory, 'AGENTS.md'))).toBe(false);
		expect(readFileSync(path.join(skillDirectory, 'SKILL.md'), 'utf8')).toBe('Custom workflow');
	});

	it('runs through a package-manager bin symlink', () => {
		const directory = project();
		const bin = path.join(directory, 'neob-agent-setup');
		symlinkSync(path.resolve(import.meta.dirname, '../bin/setup-agent.mjs'), bin);
		execFileSync(process.execPath, [bin], { cwd: directory });
		expect(existsSync(path.join(directory, 'AGENTS.md'))).toBe(true);
	});
});
