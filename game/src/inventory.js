// Nara's satchel: the objects she carries, each with its own drawn icon and a
// name the inventory strip and the cursor can speak aloud.
export const ITEM_SPECTACLES = 'spectacles';
export const ITEM_BRASS_KEY = 'brass-key';
export const ITEM_OIL_CAN = 'oil-can';
export const ITEM_MATCHES = 'matches';

const ICONS = {
  [ITEM_SPECTACLES]: `<svg viewBox="0 0 40 40" aria-label="Spectacles"><g stroke="#d8a84a" stroke-width="2.4" fill="rgba(190,220,255,0.45)"><circle cx="13" cy="20" r="8"/><circle cx="27" cy="20" r="8"/><path d="M21 20h-2M5 18l-4-3M35 18l4-3" fill="none"/></g></svg>`,
  [ITEM_BRASS_KEY]: `<svg viewBox="0 0 40 40" aria-label="Brass key"><g stroke="#d8a84a" stroke-width="3" fill="none" stroke-linecap="round"><circle cx="12" cy="20" r="6"/><path d="M18 20h16M30 20v6M34 20v4"/></g></svg>`,
  [ITEM_OIL_CAN]: `<svg viewBox="0 0 40 40" aria-label="Oil can"><g fill="#c96a28" stroke="#7a3d14" stroke-width="1.6"><rect x="10" y="16" width="18" height="16" rx="3"/><path d="M28 20l8-6-2 8z"/><rect x="16" y="8" width="6" height="8" rx="2"/></g><path d="M14 22h10" stroke="#ffe9b8" stroke-width="2"/></svg>`,
  [ITEM_MATCHES]: `<svg viewBox="0 0 40 40" aria-label="Box of matches"><g><rect x="8" y="12" width="24" height="18" rx="2" fill="#a8433a" stroke="#5a2018" stroke-width="1.6"/><rect x="8" y="12" width="24" height="6" fill="#d96a4a"/><path d="M14 24l4-6M20 24l4-6M26 24l4-6" stroke="#ffe9b8" stroke-width="1.8" stroke-linecap="round"/></g></svg>`,
};

const NAMES = {
  [ITEM_SPECTACLES]: 'Spectacles',
  [ITEM_BRASS_KEY]: 'Brass Key',
  [ITEM_OIL_CAN]: 'Oil Can',
  [ITEM_MATCHES]: 'Matches',
};

/** The satchel: holds items, renders the strip, tracks the selected object. */
export function createInventory(slotsEl) {
  const items = [];
  let selected = null;
  const SLOT_COUNT = 4;

  function render() {
    slotsEl.innerHTML = '';
    for (let i = 0; i < SLOT_COUNT; i += 1) {
      const slot = document.createElement('div');
      const id = items[i];
      slot.className = 'slot' + (id ? ' filled' : '') + (id && id === selected ? ' selected' : '');
      if (id) {
        slot.innerHTML = ICONS[id];
        slot.title = NAMES[id];
        const key = document.createElement('span');
        key.className = 'key';
        key.textContent = String(i + 1);
        slot.appendChild(key);
        slot.addEventListener('click', (event) => {
          event.stopPropagation();
          select(selected === id ? null : id);
        });
      } else {
        slot.title = 'Empty';
      }
      slotsEl.appendChild(slot);
    }
  }
  function select(id) {
    selected = id;
    render();
  }
  render();
  return {
    get items() { return [...items]; },
    get selected() { return selected; },
    has(id) { return items.includes(id); },
    add(id) {
      if (!items.includes(id)) items.push(id);
      render();
    },
    remove(id) {
      const at = items.indexOf(id);
      if (at !== -1) items.splice(at, 1);
      if (selected === id) selected = null;
      render();
    },
    select,
    clear() {
      items.length = 0;
      selected = null;
      render();
    },
    nameOf(id) { return NAMES[id] ?? id; },
  };
}
