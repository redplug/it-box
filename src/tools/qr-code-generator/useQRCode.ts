import { type MaybeRef, get } from '@vueuse/core';
import QRCode, { type QRCodeErrorCorrectionLevel, type QRCodeToDataURLOptions } from 'qrcode';
import { isRef, ref, watch } from 'vue';

export function useQRCode({
  text,
  color: { background, foreground },
  errorCorrectionLevel,
  options,
}: {
  text: MaybeRef<string | null>
  color: { foreground: MaybeRef<string>; background: MaybeRef<string> }
  errorCorrectionLevel?: MaybeRef<QRCodeErrorCorrectionLevel>
  options?: QRCodeToDataURLOptions
}) {
  const qrcode = ref('');

  watch(
    [text, background, foreground, errorCorrectionLevel].filter(isRef),
    async (_, __, onCleanup) => {
      let active = true;
      onCleanup(() => {
        active = false;
      });
      const value = get(text);
      qrcode.value = '';
      if (!value) {
        return;
      }
      try {
        const rendered = await QRCode.toDataURL(value, {
          color: {
            dark: get(foreground),
            light: get(background),
            ...options?.color,
          },
          errorCorrectionLevel: get(errorCorrectionLevel) ?? 'M',
          ...options,
        });
        if (active) {
          qrcode.value = rendered;
        }
      }
      catch {
        // Oversized payloads cannot be rendered.
      }
    },
    { immediate: true },
  );

  return { qrcode };
}
