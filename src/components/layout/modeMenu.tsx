import { House, Tablet, Baby, Settings } from 'lucide-react'
import './modeMenu.css'

type Mode = 'home' | 'tablet' | 'kids'

type ModeMenuProps = {
  activeMode: Mode
  onModeChange: (mode: Mode) => void
  onSettingsClick?: () => void
}

function ModeMenu({ activeMode, onModeChange, onSettingsClick }: ModeMenuProps) {
  return (
    <>
      <nav className="mode-menu" aria-label="Choose mode">
        <button
          className={activeMode === 'home' ? 'active' : ''}
          onClick={() => onModeChange('home')}
          aria-label="Home"
          title="Home"
        >
          <House />
        </button>

        <button
          className={activeMode === 'tablet' ? 'active' : ''}
          onClick={() => onModeChange('tablet')}
          aria-label="Tablet"
          title="Tablet"
        >
          <Tablet />
        </button>

        <button
          className={activeMode === 'kids' ? 'active' : ''}
          onClick={() => onModeChange('kids')}
          aria-label="KidsOS"
          title="KidsOS"
        >
          <Baby />
        </button>
      </nav>

      <button
        className="settings-button"
        onClick={onSettingsClick}
        aria-label="Settings"
        title="Settings"
      >
        <Settings />
      </button>
    </>
  )
}

export default ModeMenu