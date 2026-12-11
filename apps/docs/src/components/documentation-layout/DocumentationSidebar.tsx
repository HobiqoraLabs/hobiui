import { ChevronRightIcon } from "@hobiui/icons";
import { Button } from "@hobiui/react";
import { docsStrings, type DocsLang } from "../../config/i18n";
import { getNavigationLabel, getSectionTitle, navigationSections } from "../../config/navigation";
import "./DocumentationSidebar.css";

interface DocumentationSidebarProps {
  navId: string;
  activePage: string;
  searchQuery: string;
  lang: DocsLang;
  onPageChange: (pageId: string) => void;
}

export default function DocumentationSidebar({
  navId,
  activePage,
  searchQuery,
  lang,
  onPageChange,
}: DocumentationSidebarProps) {
  const t = docsStrings[lang];
  const query = searchQuery.trim().toLocaleLowerCase();
  const visibleSections = query
    ? navigationSections
        .map((section) => ({
          ...section,
          items: section.items.filter((item) =>
            `${item.label} ${item.labelHi}`.toLocaleLowerCase().includes(query),
          ),
        }))
        .filter((section) => section.items.length > 0)
    : navigationSections;

  return (
    <div className="hobiui-sidebar-frame">
      <nav
        id={navId}
        className="hobiui-sidebar"
        aria-label={t.sidebarAriaLabel}
      >
        {visibleSections.length > 0 ? (
          visibleSections.map((section) => (
            <section className="hobiui-sidebar__section" key={section.id}>
              <h2 className="hobiui-sidebar__heading">{getSectionTitle(section, lang)}</h2>
              <ul className="hobiui-sidebar__items">
                {section.items.map((item) => {
                  const isActive = activePage === item.id;
                  const ItemIcon = item.icon;
                  return (
                    <li key={item.id}>
                      <Button
                        variant="ghost"
                        size="sm"
                        active={isActive}
                        type="button"
                        className="hobiui-sidebar__link"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => onPageChange(item.id)}
                      >
                        <ItemIcon size={17} active={isActive} className="hobiui-nav-icon" />
                        <span>{getNavigationLabel(item, lang)}</span>
                        {!isActive && (
                          <ChevronRightIcon className="hobiui-sidebar__chevron" />
                        )}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        ) : (
          <p className="hobiui-sidebar__empty">{t.noPagesMatch(searchQuery)}</p>
        )}
      </nav>
    </div>
  );
}
