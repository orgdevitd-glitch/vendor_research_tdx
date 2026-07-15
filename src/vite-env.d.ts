/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NAVIGATION_DEBUG?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
