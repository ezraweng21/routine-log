'use strict';

const byId = (id) => document.getElementById(id);
const movements = new Map(exercises.map((move) => [move.id, move]));
const storageKey = 'routine-log.home-picker.v1';
const findSession = (move) => sessions.find((day) => day.groups.some((group) => group.id === move.group));
const saved = new Set();
try {
  const previous = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(previous)) previous.filter((id) => movements.has(id)).forEach((id) => saved.add(id));
} catch {
  // Browsing works in memory when browser storage is unavailable.
}
let active = movements.get(location.hash.slice(1)) || exercises[0];
let session = findSession(active),
  groupId = '',
  gear = '',
  query = '';
const dialog = byId('shortlist'),
  detail = byId('detail');
const play = byId('play'),
  slider = byId('position'),
  demo = byId('demo');
let progress = 0,
  speed = 1,
  playing = false,
  animation,
  started = 0;

function controls() {
  const button = (attr, id, label, pressed) =>
    `<button type="button" data-${attr}="${id}" aria-pressed="${pressed}">${label}</button>`;
  byId('split').innerHTML = sessions
    .map((day) => button('session', day.id, day.title, session === day))
    .join('');
  byId('gear').innerHTML = [['', 'All gear'], ...Object.entries(gearNames)]
    .map(([id, label]) => button('gear', id, label, gear === id))
    .join('');
  byId('groups').innerHTML = [{ id: '', label: 'All muscles' }, ...session.groups]
    .map((group) => button('group', group.id, group.label, groupId === group.id))
    .join('');
}
function visibleGroups() {
  return session.groups
    .filter((group) => !groupId || group.id === groupId)
    .map((group) => ({
      group,
      moves: exercises
        .filter(
          (move) =>
            move.group === group.id &&
            (!gear || move.gear === gear) &&
            [move.name, group.label, gearNames[move.gear], move.cue].join(' ').toLowerCase().includes(query)
        )
        .sort((a, b) => a.tier - b.tier)
    }))
    .filter(({ moves }) => moves.length);
}
function renderList(groups = visibleGroups()) {
  byId('results').innerHTML = groups.length
    ? groups
        .map(
          ({ group, moves }) =>
            `<section class="group-list" aria-labelledby="group-${group.id}"><h2 id="group-${group.id}">${group.label} <small>${moves.length}</small></h2>
      <ul>${moves.map((move) => `<li><button type="button" data-move="${move.id}" class="move-row" ${move === active ? 'aria-current="true"' : ''}><span><b>${move.name}</b><small>${gearNames[move.gear]} · ${tiers[move.tier]}</small></span><span class="row-end" aria-hidden="true">${saved.has(move.id) ? '✓' : '↗'}</span></button></li>`).join('')}</ul>
    </section>`
        )
        .join('')
    : '<p class="empty">No matches. Try a different search or equipment filter.</p>';
}
function renderMap(canvas, zones) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(0.082, 0, 0, 0.082, 6, 2);
  for (const [side, regions] of bodyGeometry.entries()) {
    for (const [zone, polygons] of Object.entries(regions)) {
      ctx.fillStyle = zones.includes(zone) ? '#ad5129' : '#bac1b4';
      for (const polygon of polygons) {
        const coords = polygon.split(' ').map(Number);
        ctx.beginPath();
        ctx.moveTo(coords[0] + side * 1080, coords[1]);
        for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i] + side * 1080, coords[i + 1]);
        ctx.fill();
      }
    }
  }
}
function frame(returning = false) {
  if (!active) return;
  drawMovement(demo, active, progress, returning);
  slider.value = String(Math.round(progress * 100));
  const phase = motion[active.motion].phases[progress < 0.5 ? 0 : 1];
  if (byId('phase').textContent !== phase) {
    byId('phase').textContent = phase;
    slider.setAttribute('aria-valuetext', phase);
  }
}
function run(next) {
  playing = next;
  cancelAnimationFrame(animation);
  play.textContent = next ? 'Ⅱ Pause' : '▶ Play';
  play.setAttribute('aria-pressed', String(next));
  if (next) {
    started = performance.now() - (progress * (motion[active.motion].outward || 1600)) / speed;
    animation = requestAnimationFrame(step);
  }
}
function step(now) {
  if (!playing || !active) return;
  const scene = motion[active.motion];
  const outward = scene.outward || 1600;
  const hold = scene.pause ? 750 : 370;
  const returnStart = outward + hold;
  const elapsed = ((now - started) * speed) % (returnStart + 1600);
  const returning = elapsed > returnStart;
  progress = returning ? 1 - (elapsed - returnStart) / 1600 : Math.min(1, elapsed / outward);
  frame(returning);
  animation = requestAnimationFrame(step);
}
function renderDetail() {
  run(false);
  progress = 0;
  detail.hidden = !active;
  if (!active) return;
  const group = groupsById.get(active.group);
  const [ref, url] = coaching[active.reference];
  byId('move-group').textContent = group.label;
  byId('move-gear').textContent = gearNames[active.gear];
  demo.setAttribute('aria-label', 'Schematic of ' + active.name + '. ' + active.cue);
  const added = saved.has(active.id);
  byId('info').innerHTML =
    `<div class="move-heading"><div><span class="tier tier-${active.tier}">${tiers[active.tier]}</span><h2 id="move-name" tabindex="-1">${active.name}</h2></div>
      <button type="button" class="save" data-save="${active.id}" aria-pressed="${added}">${added ? '✓ Shortlisted' : '＋ Shortlist'}</button></div>
    <p class="benefit">${active.benefit}</p>
    <div class="guide-note"><div><b>Form cue</b><p>${active.cue}</p><p class="group-note">${group.note}</p></div>
      <figure class="muscles"><canvas id="muscle-map" width="183" height="170" role="img" aria-label="Muscle map for ${group.label}"></canvas><figcaption>${group.label}</figcaption></figure></div>
    ${
      active.art
        ? `<details class="pose-sheet"><summary>View exercise illustrations</summary><div>${[
            'relaxation',
            'tension'
          ]
            .map(
              (phase, i) =>
                `<img loading="lazy" src="../assets/exercises/${active.art}-${phase}.png" alt="${active.name}, position ${i + 1}">`
            )
            .join(
              ''
            )}</div><small><a href="https://github.com/everkinetic/data">Greg Priday / Everkinetic</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small></details>`
        : ''
    }
    <a class="reference" href="${url}" target="_blank" rel="noopener">${ref} ↗</a>
    <a class="browse-link" href="#catalog">Browse more exercises ↓</a>`;
  renderMap(byId('muscle-map'), group.zones);
  frame();
}
function applyFilters() {
  const groups = visibleGroups();
  const moves = groups.flatMap((group) => group.moves);
  const next = moves.includes(active) ? active : moves[0] || null;
  if (next !== active) {
    active = next;
    renderDetail();
  }
  renderList(groups);
}
function showMove(move, scroll, updateHash = true) {
  active = move;
  if (updateHash) history.replaceState(null, '', '#' + move.id);
  renderList();
  renderDetail();
  if (scroll) detail.scrollIntoView({ block: 'start' });
}
function resetSearch() {
  byId('search').value = '';
  query = '';
}
function shortlistGroups() {
  return sessions
    .map((day) => ({
      day,
      groups: day.groups
        .map((group) => ({
          group,
          picks: exercises.filter((move) => move.group === group.id && saved.has(move.id))
        }))
        .filter(({ picks }) => picks.length)
    }))
    .filter(({ groups }) => groups.length);
}
function updateSaved() {
  byId('pick-count').textContent = String(saved.size);
  byId('copy-picks').disabled = !saved.size;
  byId('saved-list').innerHTML = saved.size
    ? shortlistGroups()
        .map(
          ({ day, groups }) =>
            `<section><h3>${day.title}</h3>${groups
              .map(
                ({ group, picks }) =>
                  `<h4>${group.label}</h4><ul>${picks
                    .map(
                      (move) =>
                        `<li><button type="button" data-open="${move.id}">${move.name}</button><button type="button" data-remove="${move.id}" aria-label="Remove ${move.name}">×</button></li>`
                    )
                    .join('')}</ul>`
              )
              .join('')}</section>`
        )
        .join('')
    : '<p class="empty">Open an exercise and tap Shortlist to save it here.</p>';
}
function toggleSaved(id) {
  const removed = saved.delete(id);
  if (!removed) saved.add(id);
  let note = '';
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    note = ' Copy your picks before closing because storage is unavailable.';
  }
  updateSaved();
  renderList();
  const button = document.querySelector(`[data-save="${id}"]`);
  if (button) {
    button.setAttribute('aria-pressed', String(!removed));
    button.textContent = removed ? '＋ Shortlist' : '✓ Shortlisted';
  }
  byId('copy-status').textContent = '';
  byId('copy-field').hidden = true;
  byId('announce').textContent = movements.get(id).name + (removed ? ' removed.' : ' shortlisted.') + note;
}
async function copyPicks() {
  const text = [
    'My Arnold split shortlist',
    ...shortlistGroups().flatMap(({ day, groups }) => [
      '',
      day.title,
      ...groups.map(({ group, picks }) => group.label + ' · ' + picks.map((move) => move.name).join(', '))
    ])
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    byId('copy-status').textContent = 'Copied. Paste your picks back in chat.';
  } catch {
    const field = byId('copy-field');
    field.hidden = false;
    field.value = text;
    field.focus();
    field.select();
    byId('copy-status').textContent = 'Copy the selected text.';
  }
}
function openMove(move, jump, updateHash) {
  session = findSession(move);
  groupId = move.group;
  gear = '';
  resetSearch();
  controls();
  showMove(move, jump, updateHash);
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.session) {
    session = sessions.find((day) => day.id === data.session);
    groupId = '';
    resetSearch();
    controls();
    applyFilters();
    byId('split').querySelector(`[data-session="${data.session}"]`).focus();
  } else if (data.group !== undefined || data.gear !== undefined) {
    const attr = data.group !== undefined ? 'group' : 'gear';
    if (attr === 'group') groupId = data.group;
    else gear = data.gear;
    controls();
    applyFilters();
    document.querySelector(`[data-${attr}="${data[attr]}"]`).focus();
  } else if (data.move) {
    showMove(movements.get(data.move), matchMedia('(max-width: 800px)').matches);
    byId('move-name').focus({ preventScroll: true });
  } else if (data.save || data.remove) {
    const remaining = dialog.querySelectorAll('[data-remove]');
    const index = data.remove ? [...remaining].indexOf(button) : -1;
    toggleSaved(data.save || data.remove);
    if (data.remove)
      (
        dialog.querySelectorAll('[data-remove]')[Math.max(0, index - 1)] || dialog.querySelector('form button')
      ).focus();
  } else if (data.open) {
    dialog.close();
    openMove(movements.get(data.open), true);
    byId('move-name').focus({ preventScroll: true });
  }
});
byId('search').addEventListener('input', (event) => {
  query = event.currentTarget.value.trim().toLowerCase();
  applyFilters();
});
play.addEventListener('click', () => run(!playing));
slider.addEventListener('input', () => {
  run(false);
  progress = Number(slider.value) / 100;
  frame();
});
byId('speed').setAttribute('aria-label', 'Slow playback');
byId('speed').addEventListener('click', (event) => {
  speed = speed === 1 ? 0.5 : 1;
  event.currentTarget.textContent = speed === 1 ? '1×' : '½×';
  event.currentTarget.setAttribute('aria-pressed', String(speed < 1));
  if (playing) run(true);
});
byId('open-picks').addEventListener('click', () => {
  byId('copy-field').hidden = true;
  byId('copy-status').textContent = '';
  run(false);
  dialog.showModal();
});
byId('copy-picks').addEventListener('click', copyPicks);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) run(false);
});
window.addEventListener('hashchange', () => {
  const move = movements.get(location.hash.slice(1));
  if (move) openMove(move, false, false);
});
controls();
renderList();
renderDetail();
updateSaved();
