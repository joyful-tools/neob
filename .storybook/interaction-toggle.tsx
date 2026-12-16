import { Play, Stop } from '@phosphor-icons/react';
import React from 'react';
import { IconButton } from 'storybook/internal/components';

import { INTERACTION_STORAGE_KEY } from '../packages/neob-ui/src/lib/storybook-interactions';

export const ADDON_ID = 'toggle-interaction';
export const TOOL_ID = `${ADDON_ID}/tool`;

function getInitialDisableInteractions() {
	const storedPreference = globalThis.window.localStorage.getItem(INTERACTION_STORAGE_KEY);
	if (storedPreference !== null) return storedPreference === 'true';

	return true;
}

export function InteractionToggle() {
	const [disableInteractions, setDisableInteractions] = React.useState(getInitialDisableInteractions);

	const toggleInteractions = React.useCallback(() => {
		const nextValue = !disableInteractions;
		globalThis.window.localStorage.setItem(INTERACTION_STORAGE_KEY, `${nextValue}`);
		setDisableInteractions(nextValue);
		globalThis.window.location.reload();
	}, [disableInteractions]);

	return (
		<IconButton
			aria-label={disableInteractions ? 'Enable interactions' : 'Disable interactions'}
			onClick={toggleInteractions}
			aria-pressed={!disableInteractions}
		>
			{disableInteractions ? <Play /> : <Stop />}
			Interactions
		</IconButton>
	);
}
InteractionToggle.displayName = 'InteractionToggle';
