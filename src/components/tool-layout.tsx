import type { ReactNode } from "react";

type ToolLayoutProps = {
  title: ReactNode;
  intro: ReactNode;
  action?: ReactNode;
  children: ReactNode;
};

export function ToolLayout({ title, intro, action, children }: ToolLayoutProps) {
  return (
    <div className="max-md:flex max-md:flex-col max-md:gap-4 max-md:[&>:last-child]:order-2 md:space-y-8">
      <div className="max-md:contents">
        <h1 className="text-[22px] max-md:leading-7 font-semibold tracking-tight text-foreground max-md:-order-2 md:text-4xl">{title}</h1>
        <p className="max-w-prose text-[15px] leading-7 text-muted-foreground max-md:order-1 mt-3 md:text-base">
          {intro}
        </p>
        {action && <div className="max-md:order-1 max-md:-mt-2 md:mt-1">{action}</div>}
      </div>
      {children}
    </div>
  );
}
