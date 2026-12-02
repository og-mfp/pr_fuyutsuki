<script lang="ts">
    import { onDestroy, onMount } from 'svelte';
    import { Cropper } from '@we-are-singular/svelte-chop-chop';
    import '@we-are-singular/svelte-chop-chop/themes/default';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import * as Select from '@/components/ui/select';

    type Options = { crop?: boolean; rotate?: boolean; size?: boolean };
    let { onSave, onCancel, initialImage, enable = {}, aspectRatio = null, maxFileSize, maxOutputWidth, outputFormat = 'image/png' }: {
        onSave: (blob: Blob) => void | Promise<void>;
        onCancel: () => void;
        initialImage?: string | Blob;
        enable?: Options;
        aspectRatio?: number | null;
        maxFileSize?: number;
        maxOutputWidth?: number;
        outputFormat?: 'image/png' | 'image/jpeg' | 'image/webp';
    } = $props();

    let bitmap = $state<ImageBitmap>();
    let source = $state<HTMLCanvasElement>();
    let rotation = $state(0);
    let zoom = $state(1);
    let cropRatio = $state<number | null>(null);
    let width = $state(0);
    let ready = $state(false);
    let processing = $state(false);
    let error = $state('');
    let selection = 0;
    const touches = new Map<number, { x: number; y: number }>();
    let pinchDistance = 0;
    let pinching = false;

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

    async function loadImage(file: Blob) {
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
            zoom = 1;
            renderSource();
        } catch {
            if (current === selection) error = 'This image could not be opened.';
        }
    }

    onMount(async () => {
        if (!initialImage) return;
        if (initialImage instanceof Blob) {
            await loadImage(initialImage);
            return;
        }
        const current = ++selection;
        try {
            const response = await fetch(initialImage);
            if (!response.ok) throw new Error();
            const file = await response.blob();
            if (current === selection) await loadImage(file);
        } catch {
            if (current === selection) error = 'This image could not be opened.';
        }
    });

    function rotate() {
        rotation = (rotation + 90) % 360;
        renderSource();
    }

    function changeZoom(factor: number) {
        zoom = Math.max(0.25, Math.min(4, zoom * factor));
    }

    function touchDown(event: PointerEvent) {
        if (event.pointerType !== 'touch') return;
        touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (touches.size === 2) {
            const [a, b] = [...touches.values()];
            pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
            pinching = true;
        }
    }

    function touchMove(event: PointerEvent) {
        if (event.pointerType !== 'touch' || !touches.has(event.pointerId)) return;
        touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (!pinching) return;
        event.stopPropagation();
        if (touches.size !== 2) return;
        const [a, b] = [...touches.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDistance > 0 && distance > 0 && !processing) changeZoom(distance / pinchDistance);
        pinchDistance = distance;
    }

    function touchEnd(event: PointerEvent) {
        if (event.pointerType !== 'touch') return;
        touches.delete(event.pointerId);
        if (touches.size === 2) {
            const [a, b] = [...touches.values()];
            pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
        }
        if (touches.size < 2) pinching = false;
    }

    function cancel() {
        touches.clear();
        pinching = false;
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

    function exportCrop(crop: { x: number; y: number; width: number; height: number }): Promise<Blob> {
        return new Promise((resolve, reject) => {
            if (!source) return reject(new Error('No image selected.'));
            const cropWidth = crop.width / zoom;
            const cropHeight = crop.height / zoom;
            const requestedWidth = enable.size === false ? cropWidth : width;
            const scale = Math.min(1, requestedWidth / cropWidth, maxOutputWidth ? maxOutputWidth / cropWidth : 1, maxOutputWidth ? maxOutputWidth / cropHeight : 1);
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(cropWidth * scale));
            canvas.height = Math.max(1, Math.round(cropHeight * scale));
            const context = canvas.getContext('2d');
            if (!context) return reject(new Error('Image export failed.'));
            const x = source.width / 2 + (crop.x - source.width / 2) / zoom;
            const y = source.height / 2 + (crop.y - source.height / 2) / zoom;
            context.scale(canvas.width / cropWidth, canvas.height / cropHeight);
            context.drawImage(source, -x, -y);
            canvas.toBlob((blob) => blob && blob.type === outputFormat ? resolve(blob) : reject(new Error('Image export format is not supported.')), outputFormat, 0.9);
        });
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
    {#if source}
        {#if enable.crop !== false}
            {#key source}
                <div onpointerdowncapture={touchDown} onpointermovecapture={touchMove} onpointerupcapture={touchEnd} onpointercancelcapture={touchEnd} onwheelcapture={(event) => { event.preventDefault(); event.stopPropagation(); if (!processing) changeZoom(event.deltaY < 0 ? 1.1 : 1 / 1.1); }}>
                <Cropper src={source} class="editor-image-zoom" aspectRatio={aspectRatio ?? cropRatio} style={`height: 320px; width: 100%; --image-zoom: ${zoom};`} onready={() => ready = true} onerror={(cause) => error = cause.message}>
                    {#snippet toolbar(cropper)}
                        <div class="sr-only" aria-live="polite">Image ready for cropping</div>
                        <div class="absolute right-2 top-2 z-20 flex gap-2">
                            <Button type="button" variant="secondary" onclick={() => changeZoom(1.1)} disabled={!ready || processing}>Zoom in</Button>
                            <Button type="button" variant="secondary" onclick={() => changeZoom(1 / 1.1)} disabled={!ready || processing}>Zoom out</Button>
                        </div>
                        <div class="absolute bottom-2 right-2 z-20">
                            <Button type="button" onclick={() => save(() => exportCrop(cropper.crop.pixels))} disabled={!ready || processing || (enable.size !== false && (!Number.isFinite(width) || width < 1))}>{processing ? 'Preparing…' : 'Use this image'}</Button>
                        </div>
                    {/snippet}
                </Cropper>
                </div>
            {/key}
        {:else}
            <img src={source.toDataURL()} alt="Selected preview" class="max-h-80 max-w-full object-contain" />
        {/if}
        <div class="flex flex-wrap items-end gap-3">
            {#if enable.rotate !== false}<Button type="button" variant="outline" onclick={rotate} disabled={processing}>Rotate 90°</Button>{/if}
            {#if enable.crop !== false && aspectRatio === null}
                <div class="grid gap-1 text-sm">
                    <span>Aspect ratio</span>
                    <Select.Root type="single" items={[{ value: 'free', label: 'Free' }, { value: '1', label: '1:1' }, { value: String(4 / 3), label: '4:3' }, { value: String(16 / 9), label: '16:9' }]} value={cropRatio === null ? 'free' : String(cropRatio)} onValueChange={(value) => cropRatio = value === 'free' ? null : Number(value)} disabled={processing}>
                        <Select.Trigger aria-label="Aspect ratio"><Select.Value /></Select.Trigger>
                        <Select.Content><Select.Group>
                            <Select.Item value="free" label="Free">Free</Select.Item>
                            <Select.Item value="1" label="1:1">1:1</Select.Item>
                            <Select.Item value={String(4 / 3)} label="4:3">4:3</Select.Item>
                            <Select.Item value={String(16 / 9)} label="16:9">16:9</Select.Item>
                        </Select.Group></Select.Content>
                    </Select.Root>
                </div>
            {/if}
            {#if enable.size !== false}<label class="grid gap-1 text-sm">Maximum output width<Input type="number" min="1" max={source.width} bind:value={width} disabled={processing} /></label>{/if}
            {#if enable.crop === false}<Button type="button" onclick={() => save(exportWhole)} disabled={processing || (enable.size !== false && (!Number.isFinite(width) || width < 1))}>Use this image</Button>{/if}
            <Button type="button" variant="outline" onclick={onCancel} disabled={processing}>Cancel</Button>
        </div>
    {/if}
    {#if error}<p role="alert" class="text-sm text-destructive">{error}</p>{/if}
</div>

<style>
    :global(.editor-image-zoom .chop-canvas) {
        transform: scale(var(--image-zoom));
    }
</style>
