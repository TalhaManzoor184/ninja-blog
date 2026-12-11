export type Faq = { q: string; a: string };
export type Tool = {
  slug: string; name: string; category: string; title: string; metaDescription: string;
  primaryKeyword: string; secondaryKeywords: string[]; longTailKeywords: string[];
  introduction: string; features: string[]; howTo: string[];
  useCaseTitle?: string; useCase?: string[]; whyUs?: string;
  examples: { title: string; code: string }[]; faqs: Faq[]; relatedTools: string[];
};
const modules = import.meta.glob('../../content/tools/*.json', { eager: true, import: 'default' }) as Record<string, Tool>;
export const tools: Tool[] = Object.values(modules).sort((a, b) => a.name.localeCompare(b.name));
export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
