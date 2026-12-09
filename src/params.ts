/**
 * What the page's address asks for, read once at load: the work switches
 * (?palette=, ?finish=, ?light=, ?settings) and `pnpm bake`'s export.
 */
const search = new URLSearchParams(window.location.search)

/** One parameter of the address the page was loaded with. */
export function param(name: string) {
  return search.get(name)
}

/** `pnpm bake` opens the page with ?bake=export to hand the room to Blender: everything holds still. */
export const EXPORTING = param('bake') === 'export'

/** The palette and finish switches are a work tool: in dev, or with ?settings. */
export const SETTINGS_AVAILABLE = import.meta.env.DEV || search.has('settings')
