// Mouse and keyboard: the cursor always says what answers back, Tab cycles what
// can be touched, Enter uses it, number keys pick an object from the satchel.
import { VIEW_H, VIEW_W } from './scene.js';
import { hotspotAt, visibleHotspots } from './puzzles.js';

export function createInput(canvas, game, elements) {
  const { hoverLabel, status } = elements;
  let hover = null;
  let focusIndex = -1;

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
      clientX: event.clientX,
      clientY: event.clientY,
    };
  }
  function labelFor(hotspot) {
    if (!hotspot) return '';
    const item = game.inventory.selected;
    if (item) return `Use ${game.inventory.nameOf(item)} on ${hotspot.label}`;
    return hotspot.label;
  }
  function placeLabel(point, text) {
    const stage = canvas.parentElement.getBoundingClientRect();
    hoverLabel.style.left = `${point.clientX - stage.left}px`;
    hoverLabel.style.top = `${point.clientY - stage.top}px`;
    hoverLabel.textContent = text;
    hoverLabel.hidden = false;
  }

  canvas.addEventListener('mousemove', (event) => {
    if (game.ending) return;
    const point = toScene(event);
    hover = hotspotAt(game.state, point.x, point.y);
    focusIndex = hover ? visibleHotspots(game.state).indexOf(hover) : -1;
    if (hover) {
      canvas.style.cursor = 'pointer';
      placeLabel(point, labelFor(hover));
      status.textContent = labelFor(hover);
    } else {
      canvas.style.cursor = 'default';
      hoverLabel.hidden = true;
    }
    game.hover = hover;
  });
  canvas.addEventListener('mouseleave', () => {
    hover = null;
    game.hover = null;
    hoverLabel.hidden = true;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    game.sounds.start();
    if (game.ending) return;
    if (game.dialogue.active) { game.dialogue.advance(); return; }
    const point = toScene(event);
    const hotspot = hotspotAt(game.state, point.x, point.y);
    game.sounds.click();
    if (hotspot) game.walkToHotspot(hotspot);
    else game.walkToPoint(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') { game.toggleMute(); return; }
    if (game.ending) return;
    if (event.key === 'Escape') {
      if (game.dialogue.active) { game.dialogue.close(); return; }
      if (game.inventory.selected) { game.inventory.select(null); return; }
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      game.sounds.start();
      if (game.dialogue.active) { game.dialogue.advance(); return; }
      const hotspot = visibleHotspots(game.state)[focusIndex];
      if (hotspot) game.walkToHotspot(hotspot);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const list = visibleHotspots(game.state);
      if (list.length === 0) return;
      focusIndex = (focusIndex + (event.shiftKey ? list.length - 1 : 1)) % list.length;
      const hotspot = list[focusIndex];
      game.hover = hotspot;
      const rect = canvas.getBoundingClientRect();
      const stage = canvas.parentElement.getBoundingClientRect();
      placeLabel(
        { clientX: stage.left + rect.left + ((hotspot.x + hotspot.w / 2) / VIEW_W) * rect.width,
          clientY: stage.top + rect.top + (hotspot.y / VIEW_H) * rect.height },
        labelFor(hotspot),
      );
      status.textContent = labelFor(hotspot);
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= 4) {
      const id = game.inventory.items[digit - 1];
      if (id) {
        game.inventory.select(game.inventory.selected === id ? null : id);
        game.sounds.click();
      }
    }
  });

  return {
    get hover() { return hover; },
    clearHover() { hover = null; game.hover = null; hoverLabel.hidden = true; },
  };
}
