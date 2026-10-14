<script lang="ts">
    import * as NativeSelect from '@/components/ui/native-select';
</script>

<div class="flex flex-wrap items-center gap-3">
    <NativeSelect.Root aria-label="Default select"><NativeSelect.Option value="one">Default size</NativeSelect.Option><NativeSelect.Option value="two">Second option</NativeSelect.Option></NativeSelect.Root>
    <NativeSelect.Root aria-label="Small select" size="sm"><NativeSelect.Option value="small">Small size</NativeSelect.Option></NativeSelect.Root>
    <NativeSelect.Root aria-label="Disabled select" disabled><NativeSelect.Option value="disabled">Disabled</NativeSelect.Option></NativeSelect.Root>
</div>
