import * as perfectCursorsModule from 'perfect-cursors';
import { useEffect, useState, useRef } from 'react';

import type { PerfectCursor } from 'perfect-cursors';

interface PerfectCursorNamespace {
	readonly PerfectCursor?: typeof perfectCursorsModule.PerfectCursor;
	readonly default?: {
		readonly PerfectCursor?: typeof perfectCursorsModule.PerfectCursor;
	};
}

// Node.js ESM loads perfect-cursors' CJS entry under default, whereas bundlers and CJS expose the named export directly.
function resolvePerfectCursor(moduleValue: PerfectCursorNamespace): typeof perfectCursorsModule.PerfectCursor {
	const resolved = moduleValue.PerfectCursor ?? moduleValue.default?.PerfectCursor;
	if (!resolved) {
		throw new Error('Unable to resolve PerfectCursor export from perfect-cursors.');
	}
	return resolved;
}

/**
 * A React hook that interpolates cursor movements using perfect-cursors for multiplayer coordination.
 * It takes a target cursor position and returns a smoothly updating CSS translate property.
 *
 * @param position Tuple [x, y] of the current target position.
 * @returns A string representation of the CSS translate property.
 */
export function usePerfectCursor(position: [number, number]): string {
	const [transform, setTransform] = useState(() => `translate(${position[0]}px, ${position[1]}px)`);
	const pcRef = useRef<PerfectCursor | null>(null);

	useEffect(() => {
		const PerfectCursorClass = resolvePerfectCursor(perfectCursorsModule);
		const pc = new PerfectCursorClass(([x, y]) => {
			setTransform(`translate(${x}px, ${y}px)`);
		});
		pcRef.current = pc;

		return () => {
			pc.dispose();
		};
	}, []);

	// Update the perfect cursor target position when prop changes
	useEffect(() => {
		if (pcRef.current) {
			pcRef.current.addPoint(position);
		}
	}, [position]);

	return transform;
}
