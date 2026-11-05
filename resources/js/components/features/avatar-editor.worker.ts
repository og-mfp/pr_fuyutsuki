type Crop = { zoom: number; rotation: number; x: number; y: number };

self.addEventListener(
    'message',
    async (event: MessageEvent<{ file: File; crop: Crop }>) => {
        const { file, crop } = event.data;
        let bitmap: ImageBitmap | undefined;
        try {
            bitmap = await createImageBitmap(file);
            const canvas = new OffscreenCanvas(512, 512);
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Canvas unavailable');
            const rotated = crop.rotation % 180 !== 0;
            const scale =
                Math.max(
                    512 / (rotated ? bitmap.height : bitmap.width),
                    512 / (rotated ? bitmap.width : bitmap.height),
                ) * crop.zoom;
            context.translate(
                256 + (crop.x * 512) / 240,
                256 + (crop.y * 512) / 240,
            );
            context.rotate((crop.rotation * Math.PI) / 180);
            context.drawImage(
                bitmap,
                (-bitmap.width * scale) / 2,
                (-bitmap.height * scale) / 2,
                bitmap.width * scale,
                bitmap.height * scale,
            );
            const blob = await canvas.convertToBlob({
                type: 'image/webp',
                quality: 0.9,
            });
            self.postMessage({ blob });
        } catch {
            self.postMessage({ error: 'Image export failed.' });
        } finally {
            bitmap?.close();
        }
    },
);
