import { describe, expect, it } from 'vite-plus/test';

import { createTooltipOutline, TOOLTIP_ARROW_LENGTH } from './tooltip-outline';

import type { TooltipPoint, TooltipSide } from './tooltip-outline';

const sides: TooltipSide[] = ['top', 'right', 'bottom', 'left'];
const shapes = [
	{ name: 'square', width: 100, height: 28, radii: ['0px', '0px', '0px', '0px'] },
	{ name: 'pill', width: 100, height: 28, radii: ['9999px', '9999px', '9999px', '9999px'] },
	{ name: 'ellipse', width: 100, height: 28, radii: ['50%', '50%', '50%', '50%'] },
	{ name: 'unequal corners', width: 100, height: 44, radii: ['0px', '24px', '8px', '40px'] },
	{ name: 'elliptical corners', width: 140, height: 60, radii: ['70% 20%', '10% 60%', '80% 40%', '30% 90%'] },
	{ name: 'narrow', width: 16, height: 80, radii: ['9999px', '9999px', '9999px', '9999px'] },
	{ name: 'oversized corners', width: 30, height: 24, radii: ['200px 300px', '100px', '300px', '30px'] },
];

function contains(points: readonly TooltipPoint[], point: TooltipPoint): boolean {
	let inside = false;
	for (const [index, start] of points.entries()) {
		const end = points[(index + 1) % points.length];
		if (start.y > point.y !== end.y > point.y && point.x < ((end.x - start.x) * (point.y - start.y)) / (end.y - start.y) + start.x)
			inside = !inside;
	}
	return inside;
}

describe.each(shapes)('$name tooltip outline', ({ width, height, radii }) => {
	it.each(sides)('joins a %s arrow at the center and near either corner without a disconnected outline', (side) => {
		const crossSize = side === 'top' || side === 'bottom' ? width : height;
		for (const center of [0.5, crossSize / 2, crossSize - 0.5]) {
			const { path, points, tip } = createTooltipOutline(width, height, radii, side, center);
			const first = points[0];
			const last = points.at(-1);
			expect(last).toBeDefined();
			if (!last) throw new Error('Tooltip outline is empty');
			expect(Math.hypot(first.x - last.x, first.y - last.y)).toBeLessThan(0.000_01);
			expect(points.some((point) => Math.hypot(point.x - tip.x, point.y - tip.y) < 0.000_01)).toBe(true);
			expect(path).not.toMatch(/NaN|Infinity/);
			expect(path.match(/M/g)).toHaveLength(1);
			expect(contains(points, { x: width / 2 + TOOLTIP_ARROW_LENGTH, y: height / 2 + TOOLTIP_ARROW_LENGTH })).toBe(true);
			for (const point of points) {
				expect(point.x).toBeGreaterThanOrEqual(-0.000_01);
				expect(point.x).toBeLessThanOrEqual(width + 2 * TOOLTIP_ARROW_LENGTH + 0.000_01);
				expect(point.y).toBeGreaterThanOrEqual(-0.000_01);
				expect(point.y).toBeLessThanOrEqual(height + 2 * TOOLTIP_ARROW_LENGTH + 0.000_01);
			}
		}
	});
});

it('keeps the original rounded corner outside the arrow join', () => {
	const { points } = createTooltipOutline(100, 28, ['9999px', '9999px', '9999px', '9999px'], 'top', 50);
	expect(contains(points, { x: 9, y: 9 })).toBe(false);
	expect(contains(points, { x: 13, y: 22 })).toBe(true);
	const ellipse = createTooltipOutline(100, 28, ['50%', '50%', '50%', '50%'], 'right', 14);
	expect(contains(ellipse.points, { x: 13, y: 10 })).toBe(false);
	expect(contains(ellipse.points, { x: 58, y: 10 })).toBe(true);
});
