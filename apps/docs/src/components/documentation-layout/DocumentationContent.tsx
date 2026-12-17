import { useEffect, useState, type ComponentType } from "react";
import { Alert } from "@hobiui/react";
import { docsStrings, type DocsLang } from "../../config/i18n";
import "./DocumentationContent.css";

type MdxModule = { default: ComponentType };

const mdxModules = import.meta.glob("../../content/**/*.mdx", {
  eager: true,
}) as Record<string, MdxModule>;

function getDocument(pageId: string, lang: DocsLang): { Document?: ComponentType; isFallback: boolean } {
  if (lang === "hi") {
    const hindiMatch = Object.entries(mdxModules).find(
      ([path]) => path.includes("/content/hi/") && path.endsWith(`/${pageId}.mdx`),
    )?.[1].default;
    if (hindiMatch) return { Document: hindiMatch, isFallback: false };
  }

  const englishMatch = Object.entries(mdxModules).find(
    ([path]) => !path.includes("/content/hi/") && path.endsWith(`/${pageId}.mdx`),
  )?.[1].default;

  return { Document: englishMatch, isFallback: lang === "hi" && Boolean(englishMatch) };
}

export function DocumentationOutline({
  pageId,
  lang,
  onNavigate,
}: {
  pageId: string;
  lang: DocsLang;
  onNavigate?: () => void;
}) {
  const t = docsStrings[lang];
  const [headings, setHeadings] = useState<Array<{ id: string; label: string }>>([]);
  const [currentSection, setCurrentSection] = useState("");

  useEffect(() => {
    const article = document.querySelector(".hobiui-docs-page");
    const headingElements = Array.from(
      article?.querySelectorAll<HTMLHeadingElement>("h2[id]") ?? [],
    ).filter((heading) => !heading.closest(".component-playground__preview, dialog"));
    const nextHeadings = headingElements.map((heading) => ({
      id: heading.id,
      label: heading.textContent?.trim() ?? heading.id,
    }));
    setHeadings(nextHeadings);
    setCurrentSection(nextHeadings[0]?.id ?? "");

    const workspace = document.querySelector(".hobiui-workspace");
    if (!workspace || headingElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      const firstVisible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (firstVisible) setCurrentSection(firstVisible.target.id);
    }, { root: workspace, rootMargin: "-8% 0px -76% 0px", threshold: 0 });

    headingElements.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [pageId, lang]);

  if (headings.length === 0) return null;

  return (
    <nav className="docs-outline" aria-label={t.pageSectionsAriaLabel}>
      {headings.map(({ id, label }) => (
        <a
          href={`#${id}`}
          aria-current={currentSection === id ? "location" : undefined}
          key={id}
          onClick={onNavigate}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

export default function DocumentationContent({
  pageId,
  lang,
  onNavigate,
}: {
  pageId: string;
  lang: DocsLang;
  onNavigate?: (pageId: string) => void;
}) {
  const t = docsStrings[lang];
  const { Document, isFallback } = getDocument(pageId, lang);

  if (!Document) return null;

  return (
    <article
      className={`hobiui-docs-page hobiui-docs-page--${pageId}`}
      key={`${lang}-${pageId}`}
      lang={isFallback ? "en" : lang}
      onClick={(event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const link = target.closest<HTMLAnchorElement>('a[href^="?page="]');
        if (!link) return;

        const destination = new URL(link.href, window.location.href).searchParams.get("page");
        if (!destination) return;
        event.preventDefault();
        onNavigate?.(destination);
      }}
    >
      {isFallback && (
        <Alert
          variant="info"
          title={t.fallbackNoticeTitle}
          lang={lang}
          className="hobiui-docs-fallback-notice"
        >
          {t.fallbackNoticeBody}
        </Alert>
      )}
      <Document />
    </article>
  );
}
