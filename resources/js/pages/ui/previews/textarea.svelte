<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Textarea } from '@/components/ui/textarea';
</script>

<Field.Group class="max-w-2xl sm:grid sm:grid-cols-2">
    <Field.Field><Field.Label for="textarea-empty">Empty</Field.Label><Textarea id="textarea-empty" placeholder="Write a message" /></Field.Field>
    <Field.Field><Field.Label for="textarea-filled">Filled</Field.Label><Textarea id="textarea-filled" value="Existing message" /></Field.Field>
    <Field.Field data-invalid><Field.Label for="textarea-invalid">Invalid</Field.Label><Textarea id="textarea-invalid" aria-invalid="true" value="Invalid message" /></Field.Field>
    <Field.Field data-disabled><Field.Label for="textarea-disabled">Disabled</Field.Label><Textarea id="textarea-disabled" placeholder="Disabled" disabled /></Field.Field>
</Field.Group>
