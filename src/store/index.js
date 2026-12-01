import { createPinia } from 'pinia'

const pinia = createPinia()
export default pinia

export { useUserStore } from './modules/user'
export { usePermissionStore } from './modules/permission'
export { useAppStore } from './modules/app'
export { useSettingsStore } from './modules/settings'
export { useTagsViewStore } from './modules/tagsView'
export { useFloatWindowStore } from './modules/floatWindow'
