export function createConfigurationImages(
    onRemove: (key: string) => void,
    onChange: () => void,
) {
    let previews = $state<Record<string, { name: string; url: string }>>({});
    let uploadValues = $state<Record<string, string>>({});

    function clear() {
        Object.values(previews).forEach(({ url }) => URL.revokeObjectURL(url));
        previews = {};
        uploadValues = {};
    }

    return {
        get previews() {
            return previews;
        },
        get uploadValues() {
            return uploadValues;
        },
        select(key: string, file?: File) {
            if (!file) return;
            if (previews[key]) URL.revokeObjectURL(previews[key].url);
            previews[key] = { name: file.name, url: URL.createObjectURL(file) };
            onChange();
        },
        remove(key: string) {
            if (previews[key]) URL.revokeObjectURL(previews[key].url);
            delete previews[key];
            uploadValues[key] = '';
            onRemove(key);
        },
        clear,
    };
}
