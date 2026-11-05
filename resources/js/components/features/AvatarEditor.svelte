<script lang="ts">
    import { Button } from '@/components/ui/button';

    type Crop = { zoom: number; rotation: number; x: number; y: number };

    let { onSave }: { onSave: (blob: Blob) => Promise<void> | void } = $props();
    let canvas = $state<HTMLCanvasElement>();
    let bitmap: ImageBitmap | undefined = $state();
    let sourceFile: File | undefined = $state();
    let crop = $state<Crop>({ zoom: 1, rotation: 0, x: 0, y: 0 });
    let processing = $state(false);
    let error = $state('');
    let drag: { x: number; y: number } | undefined;
    let selection = 0;

    function draw(target: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, size: number) {
        if (!bitmap) return;
        target.clearRect(0, 0, size, size);
        const rotated = crop.rotation % 180 !== 0;
        const scale = Math.max(size / (rotated ? bitmap.height : bitmap.width), size / (rotated ? bitmap.width : bitmap.height)) * crop.zoom;
        target.save();
        target.translate(size / 2 + crop.x * size / 240, size / 2 + crop.y * size / 240);
        target.rotate(crop.rotation * Math.PI / 180);
        target.drawImage(bitmap, -bitmap.width * scale / 2, -bitmap.height * scale / 2, bitmap.width * scale, bitmap.height * scale);
        target.restore();
    }

    function moveCrop(x: number, y: number) {
        if (!bitmap) return;
        const rotated = crop.rotation % 180 !== 0;
        const scale = Math.max(240 / (rotated ? bitmap.height : bitmap.width), 240 / (rotated ? bitmap.width : bitmap.height)) * crop.zoom;
        const width = (rotated ? bitmap.height : bitmap.width) * scale;
        const height = (rotated ? bitmap.width : bitmap.height) * scale;
        crop = { ...crop, x: Math.max((240 - width) / 2, Math.min((width - 240) / 2, x)), y: Math.max((240 - height) / 2, Math.min((height - 240) / 2, y)) };
    }

    $effect(() => {
        if (canvas && bitmap) draw(canvas.getContext('2d')!, 240);
    });

    async function chooseFile(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            error = 'Choose an image smaller than 2 MB.';
            return;
        }
        const currentSelection = ++selection;
        bitmap?.close();
        bitmap = undefined;
        sourceFile = undefined;
        error = '';
        try {
            const decoded = await createImageBitmap(file);
            if (currentSelection !== selection) {
                decoded.close();
                return;
            }
            bitmap = decoded;
            sourceFile = file;
            crop = { zoom: 1, rotation: 0, x: 0, y: 0 };
        } catch {
            if (currentSelection === selection) error = 'This image could not be opened. Choose a JPEG, PNG, or WebP image.';
        }
    }

    function cancel() {
        selection++;
        bitmap?.close();
        bitmap = undefined;
        sourceFile = undefined;
    }

    function rotate() {
        crop = { ...crop, rotation: (crop.rotation + 90) % 360 };
        moveCrop(crop.x, crop.y);
    }

    function exportOnMainThread(): Promise<Blob> {
        return new Promise((resolve, reject) => {
            const output = document.createElement('canvas');
            output.width = output.height = 512;
            draw(output.getContext('2d')!, 512);
            output.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Image export failed.')), 'image/webp', 0.9);
        });
    }

    async function exportImage(): Promise<Blob> {
        if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return exportOnMainThread();
        try {
            const worker = new Worker(new URL('./avatar-editor.worker.ts', import.meta.url), { type: 'module' });
            try {
                return await new Promise<Blob>((resolve, reject) => {
                    worker.onmessage = ({ data }: MessageEvent<{ blob?: Blob; error?: string }>) => data.blob ? resolve(data.blob) : reject(new Error(data.error));
                    worker.onerror = () => reject(new Error('Worker export failed.'));
                    worker.postMessage({ file: sourceFile!, crop: { ...crop } });
                });
            } finally {
                worker.terminate();
            }
        } catch {
            return exportOnMainThread();
        }
    }

    async function save() {
        if (!bitmap) return;
        processing = true;
        error = '';
        try {
            await onSave(await exportImage());
            bitmap.close();
            bitmap = undefined;
            sourceFile = undefined;
        } catch (cause) {
            error = cause instanceof Error ? cause.message : 'The image could not be exported. Please try another image.';
        } finally {
            processing = false;
        }
    }
</script>

<div class="space-y-4">
    <label class="grid gap-2 text-sm font-medium">
        Choose an image
        <input type="file" accept="image/jpeg,image/png,image/webp" onchange={chooseFile} class="text-sm file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-2" />
    </label>

    {#if bitmap}
        <div class="grid justify-items-center gap-4">
            <canvas
                bind:this={canvas}
                width="240"
                height="240"
                class="touch-none rounded-full border bg-muted"
                aria-label="Avatar crop preview. Drag or use arrow keys to reposition."
                tabindex="0"
                onpointerdown={(event) => { drag = { x: event.clientX - crop.x, y: event.clientY - crop.y }; event.currentTarget.setPointerCapture(event.pointerId); }}
                onpointermove={(event) => { if (drag) moveCrop(event.clientX - drag.x, event.clientY - drag.y); }}
                onpointerup={() => drag = undefined}
                onpointercancel={() => drag = undefined}
                onkeydown={(event) => {
                    const step = event.shiftKey ? 20 : 5;
                    if (event.key === 'ArrowLeft') moveCrop(crop.x - step, crop.y);
                    else if (event.key === 'ArrowRight') moveCrop(crop.x + step, crop.y);
                    else if (event.key === 'ArrowUp') moveCrop(crop.x, crop.y - step);
                    else if (event.key === 'ArrowDown') moveCrop(crop.x, crop.y + step);
                    else return;
                    event.preventDefault();
                }}
            ></canvas>
            <div class="flex flex-wrap items-center justify-center gap-3">
                <label class="grid gap-1 text-sm">Zoom
                    <input type="range" min="1" max="3" step="0.05" bind:value={crop.zoom} aria-label="Zoom avatar crop" />
                </label>
                <Button type="button" variant="outline" onclick={rotate}>Rotate 90°</Button>
            </div>
            <div class="flex gap-2">
                <Button type="button" onclick={save} disabled={processing}>{processing ? 'Preparing…' : 'Use this image'}</Button>
                <Button type="button" variant="outline" onclick={cancel}>Cancel</Button>
            </div>
        </div>
    {/if}
    {#if error}<p role="alert" class="text-sm text-destructive">{error}</p>{/if}
</div>
