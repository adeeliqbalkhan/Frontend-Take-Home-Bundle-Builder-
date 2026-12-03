/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional URL to load the catalog JSON from instead of the bundled file. */
  readonly VITE_CATALOG_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
