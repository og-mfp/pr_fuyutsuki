export type SensitiveChangeAuthorizer = (
    action: string,
    payload?: Record<string, string>,
    target?: string,
) => Promise<boolean>;

export async function submitSensitiveForm(
    authorize: SensitiveChangeAuthorizer,
    action: string,
    formId: string,
    payload: Record<string, string> = {},
): Promise<void> {
    const form = document.getElementById(formId);
    if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
    if (await authorize(action, payload)) form.requestSubmit();
}
