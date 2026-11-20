<script module lang="ts">
    export const layout = { breadcrumbs: [{ title: "UI component catalog", href: "/admin/ui" }, { title: "Questionnaire", href: "/admin/ui/questionnaire" }] };
</script>

<script lang="ts">
    import * as Questionnaire from '@/components/ui/questionnaire';
    const items = [
        {
            name: 'frequency',
            required: true,
            choices: [
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
            ],
        },
    ] as const;
    let answer = $state('');

    import Showcase from '@/components/features/ui/Showcase.svelte';
    import type { CatalogEntry } from '@/lib/ui-catalog';
    let { component }: { component: CatalogEntry } = $props();
    const usage = `<script lang="ts">
    import * as Questionnaire from '@/components/ui/questionnaire';
    const items = [
        {
            name: 'frequency',
            required: true,
            choices: [
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
            ],
        },
    ] as const;
    let answer = $state('');
<\x2fscript>

<div class="flex flex-col gap-4">
    <Questionnaire.Root
        {items}
        onSubmit={(event) => {
            event.preventDefault();
            answer = String(
                new FormData(event.currentTarget as HTMLFormElement).get(
                    'frequency',
                ),
            );
        }}
    >
        <Questionnaire.Item name="frequency" required>
            <Questionnaire.Title>
                How often do you want updates?
            </Questionnaire.Title><Questionnaire.Description>
                Select one answer and submit.
            </Questionnaire.Description><Questionnaire.Choices>
                <Questionnaire.Choice value="daily">
                    Daily
                </Questionnaire.Choice><Questionnaire.Choice value="weekly">
                    Weekly
                </Questionnaire.Choice>
            </Questionnaire.Choices>
        </Questionnaire.Item><Questionnaire.Actions>
            <Questionnaire.Submit>Submit answer</Questionnaire.Submit>
        </Questionnaire.Actions>
    </Questionnaire.Root>
    <p role="status">Submitted: {answer || 'Nothing yet'}</p>
</div>`;
</script>

<Showcase
    {component}
    {usage}
    accessibility="Select a choice and submit. The local result demonstrates the named form value without contacting the server."
>
    <div class="flex flex-col gap-4">
        <Questionnaire.Root
            {items}
            onSubmit={(event) => {
                event.preventDefault();
                answer = String(
                    new FormData(event.currentTarget as HTMLFormElement).get(
                        'frequency',
                    ),
                );
            }}
        >
            <Questionnaire.Item name="frequency" required>
                <Questionnaire.Title>
                    How often do you want updates?
                </Questionnaire.Title><Questionnaire.Description>
                    Select one answer and submit.
                </Questionnaire.Description><Questionnaire.Choices>
                    <Questionnaire.Choice value="daily">
                        Daily
                    </Questionnaire.Choice><Questionnaire.Choice value="weekly">
                        Weekly
                    </Questionnaire.Choice>
                </Questionnaire.Choices>
            </Questionnaire.Item><Questionnaire.Actions>
                <Questionnaire.Submit>Submit answer</Questionnaire.Submit>
            </Questionnaire.Actions>
        </Questionnaire.Root>
        <p role="status">Submitted: {answer || 'Nothing yet'}</p>
    </div>
</Showcase>
