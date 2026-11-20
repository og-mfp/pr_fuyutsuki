<script lang="ts">
    import { onDestroy } from 'svelte';
    import { Cropper } from '@we-are-singular/svelte-chop-chop';
    import '@we-are-singular/svelte-chop-chop/themes/default';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';

    type Options = { crop?: boolean; rotate?: boolean; size?: boolean };
    let { onSave, enable = {}, aspectRatio = null, maxFileSize, maxOutputWidth, outputFormat = 'image/png' }: {
        onSave: (blob: Blob) => void | Promise<void>;
        enable?: Options;
        aspectRatio?: number | null;
        maxFileSize?: number;
        maxOutputWidth?: number;
        outputFormat?: 'image/png' | 'image/jpeg' | 'image/webp';
    } = $props();

    let bitmap = $state<ImageBitmap>();
    let source = $state<HTMLCanvasElement>();
    let rotation = $state(0);
    let width = $state(0);
    let ready = $state(false);
    let processing = $state(false);
    let error = $state('');
    let selection = 0;

    function renderSource() {
        if (!bitmap) return;
        const canvas = document.createElement('canvas');
        const sideways = rotation % 180 !== 0;
        canvas.width = sideways ? bitmap.height : bitmap.width;
        canvas.height = sideways ? bitmap.width : bitmap.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Unable to prepare image.');
        context.translate(canvas.width / 2, canvas.height / 2);
        context.rotate(rotation * Math.PI / 180);
        context.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
        width = canvas.width;
        ready = false;
        source = canvas;
    }

    async function chooseFile(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        const current = ++selection;
        bitmap?.close();
        bitmap = undefined;
        source = undefined;
        ready = false;
        error = '';
        if (maxFileSize && file.size > maxFileSize) {
            error = 'This image is too large.';
            return;
        }
        try {
            const decoded = await createImageBitmap(file);
            if (current !== selection) { decoded.close(); return; }
            bitmap = decoded;
            rotation = 0;
            renderSource();
        } catch {
            if (current === selection) error = 'This image could not be opened.';
        }
    }

    function rotate() {
        rotation = (rotation + 90) % 360;
        renderSource();
    }

    function cancel() {
        selection++;
        bitmap?.close();
        bitmap = undefined;
        source = undefined;
        ready = false;
        error = '';
    }
    onDestroy(cancel);

    async function save(exportImage: () => Promise<Blob>) {
        processing = true;
        error = '';
        try { await onSave(await exportImage()); }
        catch (cause) { error = cause instanceof Error ? cause.message : 'Image export failed.'; }
        finally { processing = false; }
    }

    function exportWhole(): Promise<Blob> {
        return new Promise((resolve, reject) => {
            if (!source) return reject(new Error('No image selected.'));
            const canvas = document.createElement('canvas');
            const requestedWidth = enable.size === false ? source.width : width;
            const scale = Math.min(1, requestedWidth / source.width, maxOutputWidth ? maxOutputWidth / source.width : 1, maxOutputWidth ? maxOutputWidth / source.height : 1);
            canvas.width = Math.max(1, Math.round(source.width * scale));
            canvas.height = Math.max(1, Math.round(source.height * scale));
            const context = canvas.getContext('2d');
            if (!context) return reject(new Error('Image export failed.'));
            context.drawImage(source, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => blob && blob.type === outputFormat ? resolve(blob) : reject(new Error('Image export format is not supported.')), outputFormat, 0.9);
        });
    }
</script>

<div class="flex flex-col gap-4">
    <label class="grid gap-2 text-sm font-medium">Choose an image
        <input type="file" accept="image/jpeg,image/png,image/webp" onchange={chooseFile} disabled={processing} />
    </label>
    {#if source}
        {#if enable.crop !== false}
            {#key source}
                <Cropper src={source} {aspectRatio} style="height: 320px; width: 100%;" onready={() => ready = true} onerror={(cause) => error = cause.message}>
                    {#snippet toolbar(cropper)}
                        <div class="sr-only" aria-live="polite">Image ready for cropping</div>
                        <div class="absolute bottom-2 right-2">
                            <Button type="button" onclick={() => save(async () => {
                                const requestedWidth = enable.size === false ? undefined : width;
                                const result = await cropper.export({ format: outputFormat, quality: 0.9, maxWidth: maxOutputWidth ? Math.min(requestedWidth ?? maxOutputWidth, maxOutputWidth) : requestedWidth, maxHeight: maxOutputWidth });
                                if (!result.blob || result.blob.type !== outputFormat) throw new Error('Image export format is not supported.');
                                return result.blob;
                            })} disabled={!ready || processing || (enable.size !== false && (!Number.isFinite(width) || width < 1))}>{processing ? 'Preparing…' : 'Use this image'}</Button>
                        </div>
                    {/snippet}
                </Cropper>
            {/key}
        {:else}
            <img src={source.toDataURL()} alt="Selected preview" class="max-h-80 max-w-full object-contain" />
        {/if}
        <div class="flex flex-wrap items-end gap-3">
            {#if enable.rotate !== false}<Button type="button" variant="outline" onclick={rotate} disabled={processing}>Rotate 90°</Button>{/if}
            {#if enable.size !== false}<label class="grid gap-1 text-sm">Maximum output width<Input type="number" min="1" max={source.width} bind:value={width} disabled={processing} /></label>{/if}
            {#if enable.crop === false}<Button type="button" onclick={() => save(exportWhole)} disabled={processing || (enable.size !== false && (!Number.isFinite(width) || width < 1))}>Use this image</Button>{/if}
            <Button type="button" variant="outline" onclick={cancel} disabled={processing}>Cancel</Button>
        </div>
    {/if}
    {#if error}<p role="alert" class="text-sm text-destructive">{error}</p>{/if}
</div>
