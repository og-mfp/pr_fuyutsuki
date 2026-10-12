# Input OTP

Use `InputOTP` for a one-time code. Import from `@/components/ui/input-otp`.

```svelte
<script lang="ts">
    import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
    let code = $state('');
</script>

<InputOTP bind:value={code} maxlength={6} aria-label="Authentication code">
    {#snippet children({ cells })}
        <InputOTPGroup>
            {#each cells as cell}
                <InputOTPSlot {cell} />
            {/each}
        </InputOTPGroup>
    {/snippet}
</InputOTP>
```

- Render slots from the `cells` snippet parameter; each `InputOTPSlot` requires its corresponding `cell`.
- `value` is bindable. For an Inertia form, submit the code through a hidden `<input name="code" value={code} />`, as in `resources/js/pages/auth/TwoFactorChallenge.svelte`.
- `InputOTPSeparator` visually divides slot groups.
- Exports: `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`, plus `Root`, `Group`, `Slot`, `Separator` aliases.
