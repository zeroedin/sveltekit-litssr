declare module 'virtual:lit-ssr' {
  export interface LitShadow {
    templateHtml: string;
    elementAttributes: Record<string, string>;
  }
  export function renderShadow(
    tagName: string,
    props?: Record<string, unknown>,
  ): LitShadow | null;
}
