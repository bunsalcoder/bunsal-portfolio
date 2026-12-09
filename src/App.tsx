import Desktop from './components/os/Desktop'
import { NotificationProvider } from './os/NotificationContext'
import { OsSettingsProvider } from './os/OsSettingsContext'
import { WindowManagerProvider } from './os/WindowManagerContext'

export default function App() {
  return (
    <OsSettingsProvider>
      <WindowManagerProvider>
        <NotificationProvider>
          <Desktop />
        </NotificationProvider>
      </WindowManagerProvider>
    </OsSettingsProvider>
  )
}
