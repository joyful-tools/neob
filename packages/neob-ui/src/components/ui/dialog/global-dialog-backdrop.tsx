import { animate, motion, useMotionValue } from 'motion/react';
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { useOverlayTransitions } from '@/hooks/use-overlay-motion';

import { useDialogStackStore } from './dialog-stack';

/**
 * Single global backdrop element. Mount once at the app root.
 *
 * The element is always mounted and only animates its opacity based on
 * whether any dialog is open. This eliminates any possibility of flicker
 * during handoff between sibling modals.
 */
export function GlobalDialogBackdrop() {
	const { enterTransition, exitTransition } = useOverlayTransitions();
	const store = useDialogStackStore();
	const count = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
	const topDialogId = useSyncExternalStore(store.subscribe, store.getTopDialogId, store.getTopDialogId);
	const animateBackdrop = useSyncExternalStore(store.subscribe, store.shouldAnimateBackdrop, store.shouldAnimateBackdrop);
	const visible = count > 0;
	const interactive = topDialogId !== undefined;
	const opacity = useMotionValue(visible ? 1 : 0);
	const backdropRef = useRef<HTMLDivElement | null>(null);
	const hasInitializedRef = useRef(false);

	useLayoutEffect(() => {
		const target = visible ? 1 : 0;
		if (!hasInitializedRef.current || (visible && !animateBackdrop)) {
			hasInitializedRef.current = true;
			opacity.jump(target);
			if (backdropRef.current) {
				backdropRef.current.style.opacity = String(target);
			}
			return;
		}
		const controls = animate(opacity, target, visible ? enterTransition : exitTransition);
		return () => controls.stop();
	}, [animateBackdrop, enterTransition, exitTransition, opacity, visible]);

	if (typeof document === 'undefined') {
		return null;
	}

	return createPortal(
		<motion.div
			ref={backdropRef}
			data-testid="modal-backdrop"
			aria-hidden="true"
			style={{ opacity, pointerEvents: interactive ? 'auto' : 'none' }}
			onClick={store.closeTop}
			className="fixed inset-0 z-40 bg-black/60"
		/>,
		document.body,
	);
}
GlobalDialogBackdrop.displayName = 'GlobalDialogBackdrop';
