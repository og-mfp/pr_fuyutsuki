<script lang="ts">
    import ImageEditor from '@/components/shared/ImageEditor.svelte';
    let output = $state('');
    let limitedOutput = $state('');
</script>
<ImageEditor onSave={async (blob) => { const image = await createImageBitmap(blob); const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height; const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0); const top = context.getImageData(1, 1, 1, 1).data; const bottom = context.getImageData(1, image.height - 2, 1, 1).data; output = `${image.width}x${image.height}:${top[0]},${top[2]}:${bottom[0]},${bottom[2]}`; image.close(); }} />
<p data-testid="output">{output}</p>
<ImageEditor enable={{ crop: false, rotate: false, size: false }} onSave={() => {}} />
<ImageEditor enable={{ crop: false, size: false }} maxFileSize={1000} maxOutputWidth={40} outputFormat="image/webp" onSave={async (blob) => { const image = await createImageBitmap(blob); limitedOutput = `${blob.type}:${image.width}x${image.height}`; image.close(); }} />
<p data-testid="limited-output">{limitedOutput}</p>
