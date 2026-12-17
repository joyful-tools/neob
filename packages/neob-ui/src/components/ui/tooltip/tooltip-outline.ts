export interface TooltipPoint {
	readonly x: number;
	readonly y: number;
}

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

const EPSILON = 0.000_01;
export const TOOLTIP_ARROW_LENGTH = 8;

function cross(first: TooltipPoint, second: TooltipPoint): number {
	return first.x * second.y - first.y * second.x;
}

function subtract(first: TooltipPoint, second: TooltipPoint): TooltipPoint {
	return { x: first.x - second.x, y: first.y - second.y };
}

function interpolate(start: TooltipPoint, end: TooltipPoint, fraction: number): TooltipPoint {
	return { x: start.x + (end.x - start.x) * fraction, y: start.y + (end.y - start.y) * fraction };
}

function contains(polygon: readonly TooltipPoint[], point: TooltipPoint): boolean {
	return polygon.every((start, index) => cross(subtract(polygon[(index + 1) % polygon.length], start), subtract(point, start)) >= -EPSILON);
}

function exteriorSegments(polygon: readonly TooltipPoint[], other: readonly TooltipPoint[]) {
	return polygon.flatMap((start, index) => {
		const end = polygon[(index + 1) % polygon.length];
		const direction = subtract(end, start);
		const cuts = [0, 1];
		for (const [otherIndex, otherStart] of other.entries()) {
			const otherDirection = subtract(other[(otherIndex + 1) % other.length], otherStart);
			const denominator = cross(direction, otherDirection);
			if (Math.abs(denominator) < EPSILON) continue;
			const displacement = subtract(otherStart, start);
			const fraction = cross(displacement, otherDirection) / denominator;
			const otherFraction = cross(displacement, direction) / denominator;
			if (fraction > EPSILON && fraction < 1 - EPSILON && otherFraction >= -EPSILON && otherFraction <= 1 + EPSILON) cuts.push(fraction);
		}
		cuts.sort((first, second) => first - second);
		return cuts.slice(1).flatMap((fraction, cutIndex) => {
			const previous = cuts[cutIndex];
			if (fraction - previous < EPSILON || contains(other, interpolate(start, end, (fraction + previous) / 2))) return [];
			return [{ start: interpolate(start, end, previous), end: interpolate(start, end, fraction) }];
		});
	});
}

function unite(body: readonly TooltipPoint[], arrow: readonly TooltipPoint[]): TooltipPoint[] {
	const segments = [...exteriorSegments(body, arrow), ...exteriorSegments(arrow, body)];
	const first = segments.shift();
	if (!first) return [...body];
	const outline = [first.start, first.end];
	while (segments.length > 0) {
		const end = outline.at(-1);
		if (!end) break;
		const nextIndex = segments.findIndex((segment) => Math.hypot(segment.start.x - end.x, segment.start.y - end.y) < EPSILON);
		if (nextIndex === -1) break;
		const [next] = segments.splice(nextIndex, 1);
		outline.push(next.end);
	}
	return outline;
}

function radiusLength(value: string, dimension: number): number {
	const length = Number.parseFloat(value);
	if (!Number.isFinite(length)) return 0;
	return Math.max(0, value.endsWith('%') ? (length * dimension) / 100 : length);
}

function roundedBody(width: number, height: number, cornerRadii: readonly string[]): TooltipPoint[] {
	const radii = cornerRadii.map((value) => {
		const [horizontal, vertical = horizontal] = value.split(/\s+/);
		return { x: radiusLength(horizontal, width), y: radiusLength(vertical, height) };
	});
	const [topLeft, topRight, bottomRight, bottomLeft] = radii;
	// CSS scales every radius together when adjacent corners would overlap.
	const scale = Math.min(
		1,
		width / (topLeft.x + topRight.x),
		width / (bottomLeft.x + bottomRight.x),
		height / (topLeft.y + bottomLeft.y),
		height / (topRight.y + bottomRight.y),
	);
	return radii
		.flatMap((radius, index) => {
			const rx = radius.x * scale;
			const ry = radius.y * scale;
			const cx = index === 0 || index === 3 ? rx : width - rx;
			const cy = index < 2 ? ry : height - ry;
			const startAngle = Math.PI + (index * Math.PI) / 2;
			// Subpixel segments let the union follow elliptical and unequal corner radii.
			return Array.from({ length: 33 }, (_, segment) => {
				const angle = startAngle + (segment * Math.PI) / 64;
				return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
			});
		})
		.filter((point, index, points) => index === 0 || Math.hypot(point.x - points[index - 1].x, point.y - points[index - 1].y) > EPSILON);
}

function createOutlinePath(outline: readonly TooltipPoint[], body: readonly TooltipPoint[]): string {
	const vertices = outline.slice(0, -1);
	const corners = vertices.map((point, index) => {
		const previous = vertices[(index + vertices.length - 1) % vertices.length];
		const next = vertices[(index + 1) % vertices.length];
		const incomingLength = Math.hypot(previous.x - point.x, previous.y - point.y);
		const outgoingLength = Math.hypot(next.x - point.x, next.y - point.y);
		// Preserve consumer corner radii and soften only the arrow tip and its joins.
		const onBody = body.some((vertex) => Math.hypot(vertex.x - point.x, vertex.y - point.y) < EPSILON);
		const trim = onBody ? 0 : Math.min(2, incomingLength / 2, outgoingLength / 2);
		return {
			point,
			start: interpolate(point, previous, trim / Math.max(EPSILON, incomingLength)),
			end: interpolate(point, next, trim / Math.max(EPSILON, outgoingLength)),
			rounded: trim > EPSILON,
		};
	});
	const start = corners.at(-1)?.end;
	if (!start) return '';
	const coordinates = (point: TooltipPoint) =>
		`${Number((point.x + TOOLTIP_ARROW_LENGTH).toFixed(4))} ${Number((point.y + TOOLTIP_ARROW_LENGTH).toFixed(4))}`;
	return (
		`M${coordinates(start)} ` +
		corners
			.map((corner) => `L${coordinates(corner.start)}${corner.rounded ? ` Q${coordinates(corner.point)} ${coordinates(corner.end)}` : ''}`)
			.join(' ') +
		' Z'
	);
}

export function createTooltipOutline(width: number, height: number, cornerRadii: readonly string[], side: TooltipSide, center: number) {
	const body = roundedBody(width, height, cornerRadii);
	const vertical = side === 'top' || side === 'bottom';
	const depth = Math.min(12, (vertical ? height : width) / 2);
	const baseAxis = side === 'top' ? height - depth : side === 'bottom' ? depth : side === 'left' ? width - depth : depth;
	const crossings = body.flatMap((start, index) => {
		const end = body[(index + 1) % body.length];
		const startAxis = vertical ? start.y : start.x;
		const endAxis = vertical ? end.y : end.x;
		if (Math.abs(startAxis - endAxis) < EPSILON || baseAxis < Math.min(startAxis, endAxis) || baseAxis > Math.max(startAxis, endAxis))
			return [];
		const point = interpolate(start, end, (baseAxis - startAxis) / (endAxis - startAxis));
		return [vertical ? point.x : point.y];
	});
	const inset = Math.min(1, (Math.max(...crossings) - Math.min(...crossings)) / 4);
	const minimum = Math.min(...crossings) + inset;
	const maximum = Math.max(...crossings) - inset;
	const halfWidth = Math.min(16, (maximum - minimum) / 2);
	const baseCenter = Math.max(minimum + halfWidth, Math.min(maximum - halfWidth, center));
	const first = baseCenter - halfWidth;
	const last = baseCenter + halfWidth;
	const tip: TooltipPoint =
		side === 'top'
			? { x: center, y: height + TOOLTIP_ARROW_LENGTH }
			: side === 'bottom'
				? { x: center, y: -TOOLTIP_ARROW_LENGTH }
				: side === 'left'
					? { x: width + TOOLTIP_ARROW_LENGTH, y: center }
					: { x: -TOOLTIP_ARROW_LENGTH, y: center };
	const arrow =
		side === 'top'
			? [tip, { x: first, y: baseAxis }, { x: last, y: baseAxis }]
			: side === 'bottom'
				? [tip, { x: last, y: baseAxis }, { x: first, y: baseAxis }]
				: side === 'left'
					? [tip, { x: baseAxis, y: last }, { x: baseAxis, y: first }]
					: [tip, { x: baseAxis, y: first }, { x: baseAxis, y: last }];
	const outline = unite(body, arrow);
	const path = createOutlinePath(outline, body);
	const points = outline.map((point) => ({ x: point.x + TOOLTIP_ARROW_LENGTH, y: point.y + TOOLTIP_ARROW_LENGTH }));
	return { path, points, tip: { x: tip.x + TOOLTIP_ARROW_LENGTH, y: tip.y + TOOLTIP_ARROW_LENGTH } };
}
