/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL que recibe por POST los mensajes de contacto en JSON. Ver .env.example. */
  readonly VITE_CONTACT_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
