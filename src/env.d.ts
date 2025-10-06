/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USERS_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}