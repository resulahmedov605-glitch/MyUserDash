import { useSyncExternalStore } from 'react'
import { ToastContainer } from 'react-toastify'
import { themeStore } from '../../store/themeStore'

const ThemedToastContainer = () => {
  const isDarkMode = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot)

  return <ToastContainer position="top-right" autoClose={2200} theme={isDarkMode ? 'dark' : 'light'} />
}

export default ThemedToastContainer
