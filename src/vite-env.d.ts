/// <reference types="vite/client" />

/** Articles publiés du blog : chemin d'origine -> source Markdown (voir scripts/blog-source.mjs). */
declare module 'virtual:blog-posts' {
  const sources: Record<string, string>;
  export default sources;
}
