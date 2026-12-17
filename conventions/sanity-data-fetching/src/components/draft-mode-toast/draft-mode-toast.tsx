'use client';

import { useIsPresentationTool } from 'next-sanity/hooks';
import { useEffect, useTransition } from 'react';
import { Toaster, toast } from 'sonner';
import { useRouter } from '@/lib/i18n/navigation';
import { disableDraftMode } from './server-functions';

export const DraftModeToast = () => {
  const isPresentationTool = useIsPresentationTool();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (isPresentationTool === false) {
      /**
       * We delay the toast in case we're inside Presentation Tool
       */
      const toastId = toast('Draft Mode Enabled', {
        id: 'draft-mode-toast',
        description: 'Content is live, refreshing automatically',
        duration: Infinity,
        action: {
          label: 'Disable',
          onClick: () =>
            startTransition(async () => {
              await disableDraftMode();
              startTransition(() => router.refresh());
            }),
        },
      });
      return () => {
        toast.dismiss(toastId);
      };
    }
  }, [router, isPresentationTool]);

  useEffect(() => {
    if (pending) {
      const toastId = toast.loading('Disabling draft mode...');
      return () => {
        toast.dismiss(toastId);
      };
    }
  }, [pending]);

  return <Toaster />;
};
