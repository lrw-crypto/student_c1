// 首頁：先選高中或高職，再進入各自的教學網（#senior、#vocational）。
// 版本決定後才載入編輯器，讓類別代碼、提示、範例和草稿都跟著版本走。
import { TRACKS, TRACK_IDS, PRINCIPLES, RESOURCES, setTrack } from './tracks.js?v=2';

const home = document.getElementById('home');
const app = document.getElementById('track-app');
let booted = '';

function escape(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function link({ label, href, note }) {
  return `<li><a href="${escape(href)}" target="_blank" rel="noopener">${escape(label)}</a>${note ? `<span>${escape(note)}</span>` : ''}</li>`;
}

function renderHome() {
  document.getElementById('track-grid').innerHTML = TRACK_IDS.map(id => {
    const track = TRACKS[id];
    return `<a class="track-card track-card--${id}" href="#${id}">
      <span class="track-code">${escape(track.codeRange)}</span>
      <h2>${escape(track.full)}</h2>
      <dl>
        <div><dt>適合</dt><dd>${escape(track.who)}</dd></div>
        <div><dt>升學</dt><dd>${escape(track.destination)}</dd></div>
        <div><dt>常見</dt><dd>${track.samples.map(item => `<span class="code-pill">${escape(item)}</span>`).join('')}</dd></div>
      </dl>
      <span class="track-go">進入${escape(track.name)}版<span aria-hidden="true">→</span></span>
    </a>`;
  }).join('');
  document.getElementById('home-principles').innerHTML = PRINCIPLES
    .map(({ title, text }) => `<li><strong>${escape(title)}</strong><p>${escape(text)}</p></li>`).join('');
}

const guideKey = id => `${TRACKS[id].storage}:guide-closed`;

function renderGuide(track) {
  let closed = false;
  try { closed = localStorage.getItem(guideKey(track.id)) === '1'; } catch { /* 無法存取時預設展開 */ }
  const guide = document.getElementById('guide');
  guide.innerHTML = `<details class="guide-box"${closed ? '' : ' open'}>
    <summary>
      <span class="guide-title">寫之前先看</span>
      <span class="guide-keys">${PRINCIPLES.map(({ title }) => `<b>${escape(title)}</b>`).join('')}</span>
      <span class="guide-toggle" aria-hidden="true"></span>
    </summary>
    <div class="guide-body">
      <div class="guide-focus"><h3>${escape(track.focus.title)}</h3><p>${escape(track.focus.text)}</p></div>
      <ol class="principle-list principle-list--compact">${PRINCIPLES.map(({ title, text }) => `<li><strong>${escape(title)}</strong><p>${escape(text)}</p></li>`).join('')}</ol>
      <div class="guide-columns">
        <div><h3>升學時怎麼挑</h3><p>${escape(track.limits)}</p></div>
        <div><h3>查目標科系的準備指引</h3><ul class="link-list">${track.guides.map(link).join('')}</ul></div>
        <div><h3>看範例、學方法</h3><ul class="link-list">${RESOURCES.map(link).join('')}</ul></div>
      </div>
    </div>
  </details>`;
  guide.querySelector('details').addEventListener('toggle', event => {
    try { localStorage.setItem(guideKey(track.id), event.currentTarget.open ? '0' : '1'); } catch { /* 只是記住展開狀態 */ }
  });
}

function applyTrack(track) {
  document.getElementById('brand-kicker').textContent = track.kicker;
  document.getElementById('hero-kicker').textContent = `${track.name}版｜${track.destination}｜代碼 ${track.codeRange}`;
  document.getElementById('hero-title').textContent = track.heroTitle;
  document.getElementById('hero-lead').textContent = track.heroLead;
  document.title = `多元表現小幫手｜${track.kicker}`;
  renderGuide(track);
}

function trackFromHash() {
  const id = decodeURIComponent(location.hash.replace(/^#/u, ''));
  return Object.hasOwn(TRACKS, id) ? id : '';
}

async function show() {
  const id = trackFromHash();
  // 編輯器已經載入另一個版本：重新整理，讓草稿和設定換成新版本。
  if (booted && id && id !== booted) {
    location.reload();
    return;
  }
  document.body.dataset.view = id || 'home';
  home.hidden = Boolean(id);
  app.hidden = !id;
  if (!id) {
    document.getElementById('brand-kicker').textContent = '高中・高職';
    document.title = '多元表現小幫手｜高中・高職';
    window.scrollTo({ top: 0 });
    return;
  }
  if (!booted) {
    booted = id;
    applyTrack(setTrack(id));
    try {
      await import('./app.js?v=14');
    } catch (error) {
      console.error(error);
      document.getElementById('panel').innerHTML = '<p class="tip">小幫手載入失敗。請重新整理頁面；如果還是不行，換一個瀏覽器試試。</p>';
    }
  } else {
    document.getElementById('brand-kicker').textContent = TRACKS[id].kicker;
    document.title = `多元表現小幫手｜${TRACKS[id].kicker}`;
  }
  window.scrollTo({ top: 0 });
}

renderHome();
addEventListener('hashchange', () => void show());
void show();
