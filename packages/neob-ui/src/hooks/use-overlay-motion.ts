import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

import type { MotionProps, Transition } from 'motion/react';

// Keep Motion panels in step with the overlay timing tokens in theme.css.
const enterTransition: Transition = { duration: 0.3, ease: [0.16, 1, 0.3, 1] };
const exitTransition: Transition = {
	duration: 0.16,
	ease: [0.22, 0.61, 0.36, 1],
};
const reducedTransition: Transition = { duration: 0 };

export function useOverlayTransitions() {
	const prefersReducedMotion = usePrefersReducedMotion();

	return {
		prefersReducedMotion,
		enterTransition: prefersReducedMotion ? reducedTransition : enterTransition,
		exitTransition: prefersReducedMotion ? reducedTransition : exitTransition,
	};
}

export function useOverlayMotion(initialScale: number = 0.9, exitScale: number = 0.95): Pick<MotionProps, 'initial' | 'animate' | 'exit'> {
	const { prefersReducedMotion, enterTransition, exitTransition } = useOverlayTransitions();

	return {
		initial: prefersReducedMotion ? false : { opacity: 0, scale: initialScale },
		animate: { opacity: 1, scale: 1, transition: enterTransition },
		exit: {
			opacity: 0,
			scale: prefersReducedMotion ? 1 : exitScale,
			transition: exitTransition,
		},
	};
}
