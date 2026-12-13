/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL que recibe por POST los mensajes de contacto en JSON. Ver .env.example. */
  readonly VITE_CONTACT_ENDPOINT?: string
}

/** Commit del build (GITHUB_SHA en el CI, "local" fuera de él). Lo define vite.config.ts. */
declare const __APP_RELEASE__: string

interface ImportMeta {
  readonly env: ImportMetaEnv
}
