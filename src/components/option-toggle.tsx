import { useId } from "react";
import { Button } from "@/components/ui/button";

type OptionToggleProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  trueLabel: string;
  falseLabel: string;
};

export function OptionToggle({ label, value, onChange, trueLabel, falseLabel }: OptionToggleProps) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2">
      <span id={labelId} className="text-sm font-medium leading-none text-foreground">
        {label}
      </span>
      <div className="flex gap-2">
        <Button size="sm" aria-pressed={value} variant={value ? "default" : "secondary"} onClick={() => onChange(true)} className="h-auto min-h-9 min-w-0 flex-1 whitespace-normal max-sm:px-1">
          {trueLabel}
        </Button>
        <Button size="sm" aria-pressed={!value} variant={!value ? "default" : "secondary"} onClick={() => onChange(false)} className="h-auto min-h-9 min-w-0 flex-1 whitespace-normal max-sm:px-1">
          {falseLabel}
        </Button>
      </div>
    </div>
  );
}
