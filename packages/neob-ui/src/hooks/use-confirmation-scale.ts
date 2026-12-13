import { useMotionValue, useTransform } from 'motion/react';

function inverseScale(scale: number) {
	return scale === 0 ? 1 : 1 / scale;
}

export function useConfirmationScale() {
	const scaleX = useMotionValue(1);
	const scaleY = useMotionValue(1);
	const labelScaleX = useTransform(scaleX, inverseScale);
	const labelScaleY = useTransform(scaleY, inverseScale);

	return {
		popupScale: { scaleX, scaleY },
		labelScale: { scaleX: labelScaleX, scaleY: labelScaleY },
	};
}
