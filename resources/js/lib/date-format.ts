export function formatDate(iso: string, format: string) {
    const [year, month, day] = iso.split('-');
    return format.replace('Y', year).replace('m', month).replace('d', day);
}
