import { router } from '@inertiajs/svelte';
import { toast } from 'svelte-sonner';
import type { FlashToast } from '@/types/ui';

export function initializeFlashToast(): void {
    router.on('flash', (event) => {
        const flash = (event as CustomEvent).detail?.flash;
        const data = flash?.toast as FlashToast | undefined;

        if (!data) {
            return;
        }

        toast[data.type](data.message);
    });

    router.on('httpException', (event) => {
        const response = (event as CustomEvent).detail?.response;

        if (response?.status !== 403) {
            return;
        }

        toast.error('You are not authorized to perform this action.');
        event.preventDefault();
    });
}
