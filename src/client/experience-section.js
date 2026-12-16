/**
 * Accessible Experience vertical tabs (desktop) + accordion (mobile <= 900px),
 * with full WAI-ARIA keyboard navigation and internal highlight panel reset.
 */

/**
 * Resolves the next tab index for vertical tablist keyboard navigation.
 * Returns null if the key is not a tab navigation key.
 *
 * @param {number} currentIndex
 * @param {string} key
 * @param {number} totalTabs
 * @returns {number | null}
 */
export function resolveNextTabIndex(currentIndex, key, totalTabs) {
  if (!Number.isInteger(totalTabs) || totalTabs <= 0) return null;
  const safeCurrent = Math.max(0, Math.min(totalTabs - 1, currentIndex));

  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return (safeCurrent + 1) % totalTabs;
    case 'ArrowUp':
    case 'ArrowLeft':
      return (safeCurrent - 1 + totalTabs) % totalTabs;
    case 'Home':
      return 0;
    case 'End':
      return totalTabs - 1;
    default:
      return null;
  }
}

/**
 * Computes the next open index for the mobile Experience accordion.
 * Clicking an already-open role collapses it (-1); clicking a closed role opens it.
 *
 * @param {number} currentOpenIndex
 * @param {number} clickedIndex
 * @param {number} totalItems
 * @returns {number}
 */
export function computeAccordionOpenIndex(currentOpenIndex, clickedIndex, totalItems) {
  if (!Number.isInteger(totalItems) || totalItems <= 0) return -1;
  if (!Number.isInteger(clickedIndex) || clickedIndex < 0 || clickedIndex >= totalItems) {
    return currentOpenIndex;
  }
  return currentOpenIndex === clickedIndex ? -1 : clickedIndex;
}

export function initExperienceWorkspace(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc) return;
  const workspace = doc.querySelector('[data-exp-tabs]');
  if (!workspace || workspace.dataset.expBound === 'true') return;
  workspace.dataset.expBound = 'true';

  const tabs = Array.from(workspace.querySelectorAll('[data-exp-tab]'));
  const groups = Array.from(workspace.querySelectorAll('[data-exp-group]'));
  const accordions = Array.from(workspace.querySelectorAll('[data-exp-accordion]'));
  const panels = Array.from(workspace.querySelectorAll('[data-exp-panel]'));

  const total = Math.min(tabs.length, groups.length, panels.length);
  if (total === 0) return;

  const mobileQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 900px)')
      : null;

  let activeTabIndex = 0;
  let accordionOpenIndex = 0;

  const isMobileMode = () => Boolean(mobileQuery && mobileQuery.matches);

  const syncDom = ({ focusTab = false, resetPanelScroll = false } = {}) => {
    const mobile = isMobileMode();
    const visibleIndex = mobile ? accordionOpenIndex : activeTabIndex;

    tabs.forEach((tab, idx) => {
      const isSelected = idx === activeTabIndex;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      tab.classList.toggle('is-active', isSelected);
    });

    groups.forEach((group, idx) => {
      const isOpen = idx === visibleIndex;
      group.dataset.open = String(isOpen);
    });

    accordions.forEach((btn, idx) => {
      const isOpen = idx === visibleIndex;
      btn.setAttribute('aria-expanded', String(isOpen));
    });

    panels.forEach((panel, idx) => {
      const isOpen = idx === visibleIndex;
      panel.hidden = !isOpen;

      if (mobile) {
        panel.setAttribute('role', 'region');
        panel.removeAttribute('tabindex');
        if (accordions[idx] && accordions[idx].id) {
          panel.setAttribute('aria-labelledby', accordions[idx].id);
        }
      } else {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('tabindex', '0');
        if (tabs[idx] && tabs[idx].id) {
          panel.setAttribute('aria-labelledby', tabs[idx].id);
        }
      }

      if (resetPanelScroll && isOpen) {
        panel.scrollTop = 0;
      }
    });

    if (focusTab && !mobile && tabs[activeTabIndex]) {
      tabs[activeTabIndex].focus();
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      activeTabIndex = idx;
      accordionOpenIndex = idx;
      syncDom({ resetPanelScroll: true });
    });

    tab.addEventListener('keydown', (event) => {
      const nextIdx = resolveNextTabIndex(idx, event.key, total);
      if (nextIdx === null) return;
      event.preventDefault();
      activeTabIndex = nextIdx;
      accordionOpenIndex = nextIdx;
      syncDom({ focusTab: true, resetPanelScroll: true });
    });
  });

  accordions.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const nextOpen = computeAccordionOpenIndex(accordionOpenIndex, idx, total);
      accordionOpenIndex = nextOpen;
      if (nextOpen !== -1) {
        activeTabIndex = nextOpen;
      }
      syncDom();
    });
  });

  // When highlights collapse back inside an internally scrolled panel, smoothly return to top of panel
  workspace.addEventListener('click', (event) => {
    const toggleBtn = event.target.closest('[data-exp-toggle]');
    if (!toggleBtn) return;
    const panel = toggleBtn.closest('[data-exp-panel]');
    if (!panel) return;
    window.requestAnimationFrame(() => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (!expanded) {
        panel.scrollTop = 0;
      }
    });
  });

  if (mobileQuery) {
    const handleMediaChange = () => {
      if (!mobileQuery.matches && accordionOpenIndex === -1) {
        accordionOpenIndex = activeTabIndex;
      }
      syncDom();
    };
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', handleMediaChange);
    } else if (typeof mobileQuery.addListener === 'function') {
      mobileQuery.addListener(handleMediaChange);
    }
  }

  syncDom({ resetPanelScroll: true });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initExperienceWorkspace());
  } else {
    initExperienceWorkspace();
  }
}
