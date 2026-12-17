import {
  Suspense,
  lazy,
  useEffect,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import { Alert, Skeleton } from "@hobiui/react";
import { docsStrings, type DocsLang } from "../../config/i18n";
import "./DocumentationContent.css";

type MdxModule = { default: ComponentType };

const mdxLoaders = import.meta.glob("../../content/**/*.mdx") as Record<
  string,
  () => Promise<MdxModule>
>;

const lazyDocCache = new Map<string, LazyExoticComponent<ComponentType>>();

function getLazyComponent(
  path: string,
  loader: () => Promise<MdxModule>,
): LazyExoticComponent<ComponentType> {
  const cached = lazyDocCache.get(path);
  if (cached) return cached;
  const created = lazy(loader);
  lazyDocCache.set(path, created);
  return created;
}

function getDocument(
  pageId: string,
  lang: DocsLang,
): { Document?: LazyExoticComponent<ComponentType>; isFallback: boolean } {
  if (lang === "hi") {
    const hindiMatch = Object.entries(mdxLoaders).find(
      ([path]) => path.includes("/content/hi/") && path.endsWith(`/${pageId}.mdx`),
    );
    if (hindiMatch) {
      return {
        Document: getLazyComponent(hindiMatch[0], hindiMatch[1]),
        isFallback: false,
      };
    }
  }

  const englishMatch = Object.entries(mdxLoaders).find(
    ([path]) => !path.includes("/content/hi/") && path.endsWith(`/${pageId}.mdx`),
  );

  if (!englishMatch) {
    return { Document: undefined, isFallback: false };
  }

  return {
    Document: getLazyComponent(englishMatch[0], englishMatch[1]),
    isFallback: lang === "hi",
  };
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
    const workspace = document.querySelector(".hobiui-workspace");
    let intersectionObserver: IntersectionObserver | null = null;

    const scanHeadings = () => {
      intersectionObserver?.disconnect();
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

      if (!workspace || headingElements.length === 0) return;

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const firstVisible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
          if (firstVisible) setCurrentSection(firstVisible.target.id);
        },
        { root: workspace, rootMargin: "-8% 0px -76% 0px", threshold: 0 },
      );

      headingElements.forEach((heading) => intersectionObserver?.observe(heading));
    };

    scanHeadings();

    const mutationObserver = workspace
      ? new MutationObserver(() => scanHeadings())
      : null;
    if (workspace && mutationObserver) {
      mutationObserver.observe(workspace, { childList: true, subtree: true });
    }

    return () => {
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
    };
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
      <Suspense fallback={<Skeleton lines={6} />}>
        <Document />
      </Suspense>
    </article>
  );
}
