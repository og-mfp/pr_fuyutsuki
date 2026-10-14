<script lang="ts">
    import * as Field from '@/components/ui/field';
    import * as RadioGroup from '@/components/ui/radio-group';
</script>

<Field.Set><Field.Legend variant="label">Choose one</Field.Legend><RadioGroup.Root value="one"><Field.Group class="gap-3"><Field.Field orientation="horizontal"><RadioGroup.Item value="one" id="radio-one" /><Field.Label for="radio-one">First</Field.Label></Field.Field><Field.Field orientation="horizontal"><RadioGroup.Item value="two" id="radio-two" /><Field.Label for="radio-two">Second</Field.Label></Field.Field></Field.Group></RadioGroup.Root></Field.Set>
