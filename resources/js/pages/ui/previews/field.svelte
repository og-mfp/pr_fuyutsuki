<script lang="ts">
    import * as Field from '@/components/ui/field';
    import { Input } from '@/components/ui/input';
</script>

<Field.Group class="max-w-xl"><Field.Field><Field.Label for="ui-field-vertical">Email</Field.Label><Input id="ui-field-vertical" type="email" placeholder="you@example.com" /><Field.Description>Vertical field.</Field.Description></Field.Field><Field.Field orientation="horizontal"><Field.Label for="ui-field-horizontal">Name</Field.Label><Input id="ui-field-horizontal" placeholder="Ada Lovelace" /></Field.Field></Field.Group>
