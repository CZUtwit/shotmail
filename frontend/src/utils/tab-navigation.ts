import type { ObjectDirective } from 'vue'

// Naive UI renders the tab labels as clickable divs. Limit navigation to this
// tab strip, so the inbox and its nested controls keep their own keyboard events.
function syncTabs(root: HTMLElement) {
  const nav = root.querySelector<HTMLElement>(':scope > .n-tabs-nav')
  const strip = nav?.querySelector<HTMLElement>('.n-tabs-rail, .n-tabs-wrapper')
  if (!strip) return
  strip.setAttribute('role', 'tablist')
  const vertical = root.matches('.n-tabs--left, .n-tabs--right')
  strip.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal')
  for (const tab of strip.querySelectorAll<HTMLElement>('.n-tabs-tab[data-name]')) {
    const selected = tab.classList.contains('n-tabs-tab--active')
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
  }
}

function navigate(event: KeyboardEvent) {
  const tab = event.target
  if (!(tab instanceof HTMLElement) || tab.getAttribute('role') !== 'tab' || event.altKey || event.ctrlKey || event.metaKey) return
  const strip = tab.closest('[role="tablist"]')
  if (!strip || strip.closest('.n-tabs') !== event.currentTarget) return
  const tabs = Array.from(strip.querySelectorAll<HTMLElement>('[role="tab"]:not([data-disabled])'))
  const index = tabs.indexOf(tab)
  if (index < 0) return
  const vertical = strip.getAttribute('aria-orientation') === 'vertical'
  let next = index
  if (event.key === (vertical ? 'ArrowDown' : 'ArrowRight')) next++
  else if (event.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) next--
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = tabs.length - 1
  else if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  const target = tabs[(next + tabs.length) % tabs.length]
  target.focus()
  target.click()
}

export const vTabNavigation: ObjectDirective<HTMLElement> = {
  mounted(root) {
    syncTabs(root)
    root.addEventListener('keydown', navigate)
  },
  updated: syncTabs,
  unmounted(root) {
    root.removeEventListener('keydown', navigate)
  },
}
