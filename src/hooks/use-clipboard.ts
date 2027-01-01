import { toast } from "@/hooks/use-toast";
import { useUiCopy } from "@/i18n/ui";

export function useClipboard() {
  const uiCopy = useUiCopy();

  return async (text: string, successTitle: string = uiCopy.copied) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: successTitle });
    } catch {
      toast({ title: uiCopy.copyFailed, variant: "destructive" });
    }
  };
}
