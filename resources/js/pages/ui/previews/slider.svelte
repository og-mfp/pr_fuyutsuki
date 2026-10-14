<script lang="ts">
    import { Slider } from '@/components/ui/slider';
</script>

<div class="flex max-w-md flex-col gap-6">
    <Slider type="single" value={50} aria-label="Single value" />
    <Slider type="single" value={50} step={10} aria-label="Stepper" />
    <Slider type="multiple" value={[25, 75]} aria-label="Range" />
    <Slider type="single" value={40} aria-label="Disabled" disabled />
</div>
