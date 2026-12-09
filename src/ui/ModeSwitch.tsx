import { useLight } from '../light/LightContext'

/** Day or night, a two-way switch on the title label. */
export function ModeSwitch() {
  const { mode, setMode } = useLight()
  return (
    <div className="mode" role="group" aria-label="Lumière de la pièce">
      {(['day', 'night'] as const).map((name) => (
        <button
          key={name}
          type="button"
          className="mode__option"
          aria-pressed={mode === name}
          onClick={() => setMode(name)}
        >
          <span aria-hidden="true">{name === 'day' ? '☀' : '☾'}</span>
          {name === 'day' ? 'Jour' : 'Nuit'}
        </button>
      ))}
    </div>
  )
}
