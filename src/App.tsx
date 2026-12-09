import Desktop from './components/os/Desktop'
import { NotificationProvider } from './os/NotificationContext'
import { OsSettingsProvider } from './os/OsSettingsContext'
import { ShellPanelsProvider } from './os/ShellPanelsContext'
import { WindowManagerProvider } from './os/WindowManagerContext'

export default function App() {
  return (
    <OsSettingsProvider>
      <WindowManagerProvider>
        <NotificationProvider>
          <ShellPanelsProvider>
            <Desktop />
          </ShellPanelsProvider>
        </NotificationProvider>
      </WindowManagerProvider>
    </OsSettingsProvider>
  )
}
