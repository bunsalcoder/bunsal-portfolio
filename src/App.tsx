import Desktop from './components/os/Desktop'
import MobileShell from './components/os/mobile/MobileShell'
import { useOsViewport } from './hooks/useOsViewport'
import { NotificationProvider } from './os/NotificationContext'
import { OsPresentationProvider } from './os/OsPresentationContext'
import { OsSettingsProvider } from './os/OsSettingsContext'
import { ShellPanelsProvider } from './os/ShellPanelsContext'
import { WindowManagerProvider } from './os/WindowManagerContext'

function OsRoot() {
  const mode = useOsViewport()

  return (
    <OsPresentationProvider mode={mode}>
      {mode === 'mobile' ? <MobileShell /> : <Desktop />}
    </OsPresentationProvider>
  )
}

export default function App() {
  return (
    <OsSettingsProvider>
      <WindowManagerProvider>
        <NotificationProvider>
          <ShellPanelsProvider>
            <OsRoot />
          </ShellPanelsProvider>
        </NotificationProvider>
      </WindowManagerProvider>
    </OsSettingsProvider>
  )
}
