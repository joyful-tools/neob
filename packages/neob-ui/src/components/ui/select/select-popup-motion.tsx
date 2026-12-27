import { useLayoutEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

import type { Select as BaseSelect } from '@base-ui/react/select';

interface SelectPopupMotionProperties {
	readonly triggerId: string;
	readonly open: boolean;
	readonly side: BaseSelect.Popup.State['side'];
	readonly transitionStatus: BaseSelect.Popup.State['transitionStatus'];
	readonly value: unknown;
}

function animateContent(list: HTMLElement, trigger: HTMLElement, timing: KeyframeAnimationOptions): Animation[] {
	const source = trigger.querySelector<HTMLElement>('[data-select-value]');
	const target = list.querySelector<HTMLElement>('[aria-selected="true"] [data-select-item-text]');
	const triggerBounds = trigger.getBoundingClientRect();
	const listBounds = list.getBoundingClientRect();
	const animations: Animation[] = [];
	let offsetX = 0;
	let offsetY = 0;
	if (source && target && source.textContent === target.textContent) {
		const sourceBounds = source.getBoundingClientRect();
		const targetBounds = target.getBoundingClientRect();
		const ownerWindow = trigger.ownerDocument.defaultView;
		if (ownerWindow) {
			const sourceStyle = ownerWindow.getComputedStyle(source);
			const targetStyle = ownerWindow.getComputedStyle(target);
			offsetX = sourceBounds.left - targetBounds.left;
			offsetY = sourceBounds.top + sourceBounds.height / 2 - targetBounds.top - targetBounds.height / 2;
			// Keep the option row height stable while its label changes size.
			animations.push(
				target.animate(
					[
						{
							fontSize: sourceStyle.fontSize,
							fontWeight: sourceStyle.fontWeight,
							letterSpacing: sourceStyle.letterSpacing,
							lineHeight: targetStyle.lineHeight,
						},
						{
							fontSize: targetStyle.fontSize,
							fontWeight: targetStyle.fontWeight,
							letterSpacing: targetStyle.letterSpacing,
							lineHeight: targetStyle.lineHeight,
						},
					],
					timing,
				),
			);
		}
	}
	const clip = `inset(${Math.max(0, triggerBounds.top - listBounds.top - offsetY)}px ${Math.max(0, listBounds.right + offsetX - triggerBounds.right)}px ${Math.max(0, listBounds.bottom + offsetY - triggerBounds.bottom)}px ${Math.max(0, triggerBounds.left - listBounds.left - offsetX)}px)`;
	animations.push(
		list.animate(
			[
				{ clipPath: clip, transform: `translate(${offsetX}px, ${offsetY}px)` },
				{ clipPath: 'inset(0px 0px 0px 0px)', transform: 'none' },
			],
			timing,
		),
	);
	return animations;
}

export function SelectPopupMotion({ triggerId, open, side, transitionStatus, value }: SelectPopupMotionProperties) {
	const surfaceRef = useRef<HTMLSpanElement>(null);
	const animationsRef = useRef<Animation[]>([]);
	const updateContentRef = useRef<(() => void) | null>(null);
	const openRef = useRef(open);
	const [animateEntry] = useState(() => transitionStatus === 'starting');
	const prefersReducedMotion = usePrefersReducedMotion();

	useLayoutEffect(() => {
		const wasOpen = openRef.current;
		openRef.current = open;
		const surface = surfaceRef.current;
		const popup = surface?.parentElement;
		if (!surface || !popup || animationsRef.current.length === 0) return;
		updateContentRef.current?.();
		if (open && wasOpen) return;

		popup.toggleAttribute('data-select-morph', true);
		surface.hidden = false;
		for (const animation of animationsRef.current) {
			animation.playbackRate = open ? 1 : -300 / 160;
			animation.play();
		}
	}, [open, value]);

	useLayoutEffect(() => {
		const surface = surfaceRef.current;
		const popup = surface?.parentElement;
		const trigger = popup?.ownerDocument.querySelector<HTMLElement>(`#${CSS.escape(triggerId)}`);
		const list = popup?.querySelector<HTMLElement>('[role="listbox"]');
		const ownerWindow = popup?.ownerDocument.defaultView;
		if (side !== 'none' || !surface || !popup || !trigger || !list || !ownerWindow) return;

		const triggerVisibility = trigger.style.visibility;
		if (prefersReducedMotion || !animateEntry) {
			trigger.style.setProperty('visibility', 'hidden');
			return () => {
				trigger.style.setProperty('visibility', triggerVisibility);
			};
		}

		// Measure after Base UI aligns the selected option, without flashing the full menu first.
		popup.style.setProperty('visibility', 'hidden');
		const frame = ownerWindow.requestAnimationFrame(() => {
			if (!openRef.current) return;
			const popupBounds = popup.getBoundingClientRect();
			const triggerBounds = trigger.getBoundingClientRect();
			const popupStyle = ownerWindow.getComputedStyle(popup);
			const triggerStyle = ownerWindow.getComputedStyle(trigger);
			const borderLeft = Number.parseFloat(popupStyle.borderLeftWidth);
			const borderTop = Number.parseFloat(popupStyle.borderTopWidth);
			if (popupBounds.width === 0 || popupBounds.height === 0) return;

			Object.assign(surface.style, {
				background: popupStyle.background,
				border: popupStyle.border,
				borderRadius: popupStyle.borderRadius,
				boxShadow: popupStyle.boxShadow,
			});
			const expanded = {
				left: `${-borderLeft}px`,
				top: `${-borderTop}px`,
				width: `${popupBounds.width}px`,
				height: `${popupBounds.height}px`,
				borderRadius: popupStyle.borderRadius,
				backgroundColor: popupStyle.backgroundColor,
				boxShadow: popupStyle.boxShadow,
			};
			const collapsed = {
				left: `${triggerBounds.left - popupBounds.left - borderLeft}px`,
				top: `${triggerBounds.top - popupBounds.top - borderTop}px`,
				width: `${triggerBounds.width}px`,
				height: `${triggerBounds.height}px`,
				borderRadius: triggerStyle.borderRadius,
				backgroundColor: triggerStyle.backgroundColor,
				boxShadow: triggerStyle.boxShadow,
			};
			const timing: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' };

			popup.toggleAttribute('data-select-morph', true);
			popup.style.removeProperty('visibility');
			trigger.style.setProperty('visibility', 'hidden');
			surface.hidden = false;
			const surfaceAnimation = surface.animate([collapsed, expanded], timing);
			// Base UI watches the popup itself to retain it until the closing animation finishes.
			const lifetimeAnimation = popup.animate({ opacity: [1, 1] }, timing);
			let contentAnimations: Animation[] = [];
			updateContentRef.current = () => {
				for (const animation of contentAnimations) animation.cancel();
				contentAnimations = animateContent(list, trigger, timing);
				for (const animation of contentAnimations) animation.currentTime = surfaceAnimation.currentTime;
				animationsRef.current = [surfaceAnimation, lifetimeAnimation, ...contentAnimations];
			};
			updateContentRef.current();
			surfaceAnimation.onfinish = () => {
				if (!openRef.current) return;
				delete popup.dataset.selectMorph;
				surface.hidden = true;
			};
		});

		return () => {
			ownerWindow.cancelAnimationFrame(frame);
			for (const animation of animationsRef.current) animation.cancel();
			animationsRef.current = [];
			updateContentRef.current = null;
			popup.style.removeProperty('visibility');
			delete popup.dataset.selectMorph;
			trigger.style.setProperty('visibility', triggerVisibility);
			surface.hidden = true;
		};
	}, [animateEntry, prefersReducedMotion, side, triggerId]);

	return <span ref={surfaceRef} hidden aria-hidden="true" className="pointer-events-none absolute -z-1 box-border" />;
}
SelectPopupMotion.displayName = 'SelectPopupMotion';
