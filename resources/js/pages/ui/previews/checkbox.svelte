<script lang="ts">
    import { Checkbox } from '@/components/ui/checkbox';
    import * as Field from '@/components/ui/field';

    let checked = $state(false);
    let checkedExample = $state(true);
    let indeterminate = $state(true);
</script>

<Field.Set><Field.Legend variant="label">Checkbox states</Field.Legend><Field.Group class="gap-3">
    <Field.Field orientation="horizontal"><Checkbox id="checkbox-unchecked" bind:checked /><Field.Label for="checkbox-unchecked">Unchecked</Field.Label></Field.Field>
    <Field.Field orientation="horizontal"><Checkbox id="checkbox-checked" bind:checked={checkedExample} /><Field.Label for="checkbox-checked">Checked</Field.Label></Field.Field>
    <Field.Field orientation="horizontal"><Checkbox id="checkbox-indeterminate" bind:indeterminate /><Field.Label for="checkbox-indeterminate">Indeterminate</Field.Label></Field.Field>
    <Field.Field orientation="horizontal" data-disabled><Checkbox id="checkbox-disabled" disabled /><Field.Label for="checkbox-disabled">Disabled</Field.Label></Field.Field>
</Field.Group></Field.Set>
