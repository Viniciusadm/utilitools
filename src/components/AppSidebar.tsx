
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/nav-link";
import { useUiCopy } from "@/i18n/ui";
import { homePath, useLocale } from "@/lib/i18n";
import { CATEGORY_LABELS, groupToolsByCategory, toolPath } from "@/lib/nav-tools";
import { House } from "lucide-react";
import { useEffect } from "react";
import { saveSidebarScroll, SIDEBAR_CONTENT_ID, sidebarScrollScript } from "@/lib/sidebar-scroll";

const linkClassName =
  "flex items-center gap-2.5 px-3 py-1.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors [&>svg]:text-muted-foreground";
const activeLinkClassName =
  "bg-primary/10 text-primary font-medium hover:bg-primary/10 hover:text-primary [&>svg]:text-primary";

export function AppSidebar() {
  const locale = useLocale();
  const copy = useUiCopy();

  useEffect(() => {
    window.addEventListener("pagehide", saveSidebarScroll);
    return () => window.removeEventListener("pagehide", saveSidebarScroll);
  }, []);

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border">
      <SidebarContent
        id={SIDEBAR_CONTENT_ID}
        role="navigation"
        aria-label={copy.toolsLabel}
        className="bg-sidebar scrollbar-sidebar py-2"
      >
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink href={homePath(locale)} end className={linkClassName} activeClassName={activeLinkClassName}>
                    <House className="h-4 w-4" />
                    <span>{copy.home.link}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {groupToolsByCategory().map(({ category, tools }) => (
          <SidebarGroup key={category}>
            <SidebarGroupLabel className="px-3 text-xs font-semibold text-foreground/70">
              {CATEGORY_LABELS[category][locale]}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {tools.map((tool) => (
                  <SidebarMenuItem key={tool.id}>
                    <SidebarMenuButton asChild>
                      <NavLink href={toolPath(tool.id, locale)} end className={linkClassName} activeClassName={activeLinkClassName}>
                        <tool.icon className="h-4 w-4" />
                        <span>{tool.title[locale]}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <script dangerouslySetInnerHTML={{ __html: sidebarScrollScript() }} />
    </Sidebar>
  );
}
