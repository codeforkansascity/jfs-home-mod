import { readonly, ref } from 'vue'
import { defineStore } from 'pinia'

export const useSidebarStore = defineStore('sidebar', () => {
  const visible = ref(true)

  const toggleVisible = (value?: boolean) => {
    visible.value = value !== undefined ? value : !visible.value
  }

  return { visible: readonly(visible), toggleVisible };
});