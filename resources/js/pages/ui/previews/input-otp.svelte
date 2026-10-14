<script lang="ts">
    import * as InputOTP from '@/components/ui/input-otp';
</script>

<InputOTP.Root maxlength={6}>{#snippet children({ cells })}<InputOTP.Group>{#each cells as cell}<InputOTP.Slot {cell} />{/each}</InputOTP.Group>{/snippet}</InputOTP.Root>
