import { useId, useState, type ReactNode } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RelatedTools } from "@/components/related-tools";
import { ToolLink } from "@/components/tool-link";
import { ToolLayout } from "@/components/tool-layout";
import { ToolFaq } from "@/components/tool-faq";
import { useUiCopy } from "@/i18n/ui";

export type ValidationResult = {
  valid: boolean;
  detail?: string;
};

type DocumentValidatorProps = {
  title: string;
  intro: ReactNode;
  generateToolId: string;
  documentName: string;
  placeholder: string;
  maxLength: number;
  isComplete: (value: string) => boolean;
  validate: (value: string) => ValidationResult;
  toolId: string;
  related: readonly string[];
  hint?: (value: string) => ReactNode;
  children: ReactNode;
};

export function DocumentValidator({
  title,
  intro,
  generateToolId,
  documentName,
  placeholder,
  maxLength,
  isComplete,
  validate,
  toolId,
  related,
  hint,
  children,
}: DocumentValidatorProps) {
  const copy = useUiCopy();
  const inputId = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<ValidationResult | null>(null);

  const handleValidate = () => {
    if (isComplete(value)) setResult(validate(value));
  };

  return (
    <ToolLayout
      title={title}
      intro={intro}
      action={
        <ToolLink id={generateToolId} className="text-primary text-sm hover:underline inline-block">
          {copy.validator.switchToGenerate}
        </ToolLink>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          handleValidate();
        }}
      >
        <div className="space-y-2 sm:w-80">
          <Label htmlFor={inputId} className="text-sm font-medium text-foreground">
            {documentName}
          </Label>
          <Input
            id={inputId}
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/[^\d .\-/]/g, "").slice(0, maxLength));
              setResult(null);
            }}
            placeholder={placeholder}
            inputMode="numeric"
            className="font-mono"
          />
          {hint && (
            <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
              {hint(value)}
            </p>
          )}
        </div>
        <Button type="submit" disabled={!isComplete(value)}>
          {copy.validator.validate}
        </Button>
      </form>

      {result && (
        <div aria-live="polite" className={`rounded-lg border p-5 flex items-center gap-3 ${result.valid ? "border-success/30 bg-success/10" : "border-destructive/30 bg-destructive/10"}`}>
          {result.valid ? (
            <CheckCircle className="h-5 w-5 text-success shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 text-destructive shrink-0" />
          )}
          <div>
            <p className="text-sm font-semibold text-foreground">
              {result.valid ? copy.validator.valid(documentName) : copy.validator.invalid(documentName)}
            </p>
            <p className="text-xs text-muted-foreground">
              {result.detail ?? (result.valid ? copy.validator.validDetail : copy.validator.invalidDetail)}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-8 border-t border-border pt-10">
        {children}
        <ToolFaq toolId={toolId} />
        <RelatedTools ids={related} />
      </div>
    </ToolLayout>
  );
}
