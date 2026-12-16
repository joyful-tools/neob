import { useCallback } from 'react';

function SegmentedLabels() {
	const ref = useCallback((element: HTMLSpanElement | null) => {
		const indicator = element?.parentElement;
		const list = indicator?.closest('[role="tablist"]');
		if (!element || !indicator || !(list instanceof HTMLElement)) return;

		const observedTabs = new Set<Element>();
		const update = () => {
			const mirror = list.cloneNode(true);
			if (!(mirror instanceof HTMLElement)) return;
			const style = getComputedStyle(list);
			const borderBox = style.boxSizing === 'border-box';

			for (const nestedIndicator of mirror.querySelectorAll('[data-segmented-indicator]')) nestedIndicator.remove();
			for (const tab of mirror.querySelectorAll<HTMLElement>('[role="tab"]')) {
				tab.style.color = 'var(--primary-container-foreground)';
				tab.style.background = 'none';
				tab.style.borderColor = 'transparent';
				tab.style.boxShadow = 'none';
				tab.style.transition = 'none';
			}
			for (const node of [mirror, ...mirror.querySelectorAll('*')]) {
				for (const attribute of ['id', 'role', 'tabindex', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'aria-selected']) {
					node.removeAttribute(attribute);
				}
			}
			Object.assign(mirror.style, {
				position: 'static',
				width: `${Number.parseFloat(style.width) - (borderBox ? Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.borderRightWidth) : 0)}px`,
				height: `${Number.parseFloat(style.height) - (borderBox ? Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth) : 0)}px`,
				margin: '0',
				border: '0',
				background: 'none',
				boxShadow: 'none',
				overflow: 'visible',
				transform: 'none',
				translate: 'none',
				scale: 'none',
				rotate: 'none',
				opacity: '1',
			});
			// A DOM mirror keeps consumer components, refs, and event handlers mounted only once.
			element.replaceChildren(mirror);

			for (const tab of observedTabs) {
				if (list.contains(tab)) continue;
				resizeObserver.unobserve(tab);
				observedTabs.delete(tab);
			}
			for (const tab of list.querySelectorAll('[role="tab"]')) {
				if (observedTabs.has(tab)) continue;
				resizeObserver.observe(tab);
				observedTabs.add(tab);
			}
		};
		const resizeObserver = new ResizeObserver(update);
		const mutationObserver = new MutationObserver((records) => {
			if (records.some(({ target }) => !indicator.contains(target))) update();
		});
		resizeObserver.observe(list);
		mutationObserver.observe(list, { attributes: true, childList: true, characterData: true, subtree: true });
		window.addEventListener('resize', update);
		list.addEventListener('load', update, true);
		update();

		return () => {
			resizeObserver.disconnect();
			mutationObserver.disconnect();
			window.removeEventListener('resize', update);
			list.removeEventListener('load', update, true);
		};
	}, []);

	return <span ref={ref} className="neo-segmented-labels" aria-hidden="true" inert />;
}
SegmentedLabels.displayName = 'SegmentedLabels';

export { SegmentedLabels };
