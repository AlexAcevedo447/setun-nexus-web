/**
 * Lanza vitest con la letra de unidad de Windows en mayúscula. Los scripts test* de
 * package.json pasan por aquí; los argumentos llegan tal cual a vitest.
 *
 * Por qué: en Windows, si el proceso arranca en "c:\…" (minúscula, como abren algunas terminales
 * de VS Code), vitest carga dos instancias de sí mismo, una por cada forma de escribir la ruta,
 * y todo archivo de test falla al cargar con
 *   TypeError: Cannot read properties of undefined (reading 'config')
 * Normalizarlo dentro de vite.config.ts no basta: para entonces vitest ya se cargó con la
 * ruta en minúscula. En Linux y macOS (y en el CI) esto no cambia nada.
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const cwd =
  process.platform === 'win32'
    ? process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase())
    : process.cwd()

const result = spawnSync(
  process.execPath,
  [join(cwd, 'node_modules', 'vitest', 'vitest.mjs'), ...process.argv.slice(2)],
  { cwd, stdio: 'inherit' },
)

if (result.error) throw result.error
process.exit(result.status ?? 1)
