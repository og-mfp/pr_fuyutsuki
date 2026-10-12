# Questionnaire

Collect answers across several steps. Import from `@/components/ui/questionnaire`.

```svelte
<script lang="ts">
    import * as UI from '@/components/ui/questionnaire';
    const items = [{ name: 'priority', required: true, choices: [{ value: 'high' }, { value: 'low' }] }] as const;
</script>

<UI.Root {items} defaultItem="priority">
    <UI.Progress />
    <UI.Item name="priority" required>
        <UI.Title>What is the priority?</UI.Title>
        <UI.Choices>
            <UI.Choice value="high">High</UI.Choice>
            <UI.Choice value="low">Low</UI.Choice>
        </UI.Choices>
        <UI.Error />
    </UI.Item>
    <UI.Actions><UI.Submit>Save</UI.Submit></UI.Actions>
</UI.Root>
```

The `items` metadata drives steps and validation. Handle `onSubmit` to save answers. `Previous`, `Skip`, `Next`, `Input`, and `ChoiceDescription` cover navigation and freeform choices.

Named exports: `Questionnaire`, `QuestionnaireProgress`, `QuestionnaireItem`, `QuestionnaireTitle`, `QuestionnaireDescription`, `QuestionnaireChoices`, `QuestionnaireChoice`, `QuestionnaireChoiceDescription`, `QuestionnaireInput`, `QuestionnaireError`, `QuestionnaireActions`, `QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext`, `QuestionnaireSubmit`. Short part names are also exported where applicable; see [the local index](../../resources/js/components/ui/questionnaire/index.ts).

[Official Questionnaire guide](https://www.shadcn-svelte.com/docs/components/questionnaire).
