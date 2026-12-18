import { ref } from 'vue'

const searchOpen = ref(false)
const navOpen = ref(false)

export function openSearch(): void {
  navOpen.value = false
  searchOpen.value = true
}

export function closeSearch(): void {
  searchOpen.value = false
}

export function closeNav(): void {
  navOpen.value = false
}

export function toggleNav(): void {
  navOpen.value = !navOpen.value
  if (navOpen.value) searchOpen.value = false
}

export function useUi() {
  return { searchOpen, navOpen, openSearch, closeSearch, closeNav, toggleNav }
}
