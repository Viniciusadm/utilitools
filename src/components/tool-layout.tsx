import type { ReactNode } from "react";

type ToolLayoutProps = {
  title: ReactNode;
  intro: ReactNode;
  action?: ReactNode;
  children: ReactNode;
};

export function ToolLayout({ title, intro, action, children }: ToolLayoutProps) {
  return (
    <div className="max-md:flex max-md:flex-col max-md:gap-5 max-md:[&>:last-child]:order-2 md:space-y-8">
      <div className="max-md:contents">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-4xl">{title}</h1>
        <p className="max-w-prose text-[15px] leading-7 text-muted-foreground max-md:order-1 mt-3 md:text-base">
          {intro}
        </p>
        {action && <div className="max-md:-mt-4 md:mt-1">{action}</div>}
      </div>
      {children}
    </div>
  );
}
