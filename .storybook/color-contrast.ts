function linearChannel(channel: number) {
	const value = channel / 255;
	return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

const linear = Array.from({ length: 256 }, (_, channel) => linearChannel(channel));

function pixelLuminance(red: number, green: number, blue: number) {
	return 0.2126 * linear[red] + 0.7152 * linear[green] + 0.0722 * linear[blue];
}

function contrastRatio(inkLuminance: number, surfaceLuminance: number) {
	return (Math.max(inkLuminance, surfaceLuminance) + 0.05) / (Math.min(inkLuminance, surfaceLuminance) + 0.05);
}

export function colorChannels(context: CanvasRenderingContext2D, color: string) {
	context.clearRect(0, 0, 1, 1);
	context.fillStyle = color;
	context.fillRect(0, 0, 1, 1);
	return [...context.getImageData(0, 0, 1, 1).data];
}

export function luminance(context: CanvasRenderingContext2D, color: string) {
	const [red, green, blue] = colorChannels(context, color);
	return pixelLuminance(red, green, blue);
}

export function contrast(context: CanvasRenderingContext2D, ink: string, surface: string) {
	return contrastRatio(luminance(context, ink), luminance(context, surface));
}

export async function createFinishSampler(scope: HTMLElement) {
	const source = getComputedStyle(scope).backgroundImage.match(/url\("(.+?)"\)/)?.[1];
	if (!source) throw new Error('Missing grain image');
	const grain = new Image();
	grain.src = source;
	await grain.decode();
	const { width, height } = grain;
	const canvas = scope.ownerDocument.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d', { willReadFrequently: true });
	if (!context) throw new Error('Cannot sample surface finishes');

	return (element: HTMLElement, ink: string) => {
		const { backgroundImage, backgroundColor } = getComputedStyle(element);
		const stops = backgroundImage.split('url(')[0].match(/(?:oklch|oklab|rgba?|color)\([^)]+\)/g);
		if (stops?.length !== 2 || !backgroundImage.includes(source)) throw new Error('Expected a two-stop gradient over the grain tile');
		const inkLuminance = luminance(context, ink);
		let minimum = Infinity;
		for (const stop of stops) {
			context.fillStyle = backgroundColor;
			context.fillRect(0, 0, width, height);
			context.drawImage(grain, 0, 0);
			context.fillStyle = stop;
			context.fillRect(0, 0, width, height);
			const { data } = context.getImageData(0, 0, width, height);
			for (let offset = 0; offset < data.length; offset += 4) {
				const surface = pixelLuminance(data[offset], data[offset + 1], data[offset + 2]);
				minimum = Math.min(minimum, contrastRatio(inkLuminance, surface));
			}
		}
		return minimum;
	};
}
