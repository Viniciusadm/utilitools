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
        <Button size="sm" aria-pressed={value} variant={value ? "default" : "secondary"} onClick={() => onChange(true)} className="flex-1 max-sm:px-1">
          {trueLabel}
        </Button>
        <Button size="sm" aria-pressed={!value} variant={!value ? "default" : "secondary"} onClick={() => onChange(false)} className="flex-1 max-sm:px-1">
          {falseLabel}
        </Button>
      </div>
    </div>
  );
}
