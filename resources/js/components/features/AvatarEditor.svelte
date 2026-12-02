<script lang="ts">
    import ImageEditor from '@/components/shared/ImageEditor.svelte';

    let { onSave, onCancel, image }: { onSave: (blob: Blob) => Promise<void> | void; onCancel: () => void; image: File } = $props();

    async function saveAvatar(blob: Blob) {
        const image = await createImageBitmap(blob);
        try {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 512;
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Image export failed.');
            context.drawImage(image, 0, 0, 512, 512);
            const output = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob((result) => result?.type === 'image/webp' ? resolve(result) : reject(new Error('WebP export is not supported.')), 'image/webp', 0.9);
            });
            await onSave(output);
        } finally {
            image.close();
        }
    }
</script>

<ImageEditor
    onSave={saveAvatar}
    {onCancel}
    initialImage={image}
    aspectRatio={1}
    maxFileSize={2 * 1024 * 1024}
    maxOutputWidth={512}
    outputFormat="image/png"
    enable={{ crop: true, rotate: true, size: false }}
/>
