import { getProjectType } from './writing.js?v=2';
import { activeTrack, trackCategory, trackCategories, categoryTag } from './tracks.js?v=2';
import { SPORT_PROFILES, getSportProfile } from './sports.js?v=2';
import { EXAMPLES } from './examples.js?v=6';
import { CONTEXT_OPTIONS, EVIDENCE_OPTIONS, getContextLabel, getEventOptions, getEventLabel, getEvidenceLabel } from './events.js?v=2';
import { generateTitle } from './titles.js?v=4';
import { composeStory, countStoryCharacters, STORY_VARIANT_COUNT } from './story.js?v=4';
import { getReflectionOptions } from './reflections.js?v=2';
import { clearDraft, loadDraft, preparePhoto, saveDraft, useStore } from './storage.js?v=2';
import { downloadDocx } from './docx.js?v=3';
import { downloadPdf } from './pdf.js?v=3';
import { MAX_PHOTOS, PAGE_WIDTH, photoMaxHeight, planA4 } from './fit.js?v=1';
import {
  STEPS, STAGES, STAGE_KEYS, NOTE_MIN, SOLVE_OPTIONS, STATUS_OPTIONS, stageExample, UPLOAD_SPECS, CHECK_ITEMS,
} from './cycle.js?v=3';
import {
  ROUTES, ROUTE_HELP, ROUTE_IDS, ROUTE_FIELDS, ROUTE_EVIDENCE, ROUTE_BRIEF_VARIANTS,
  getRoute, getFlow, findRouteField, routeSectionText, composeRouteBrief, routeTitle,
} from './routes.js?v=4';

// 高中版或高職版：由首頁（main.js）在載入這個檔案前決定。
const track = activeTrack();
useStore(track.storage);

const themes = {
  green: { accent: '#24634e' },
  blue: { accent: '#274996' },
  clay: { accent: '#a14b32' },
};

const defaultState = {
  step: 0, mode: 'guided', type: '', customType: '', activityName: '', sport: '', customSport: '', event: '', context: '', title: '', name: '', department: '', date: '',
  role: '', focus: '', action: '', challengeChoice: '', challenge: '', outcomeChoice: '', outcome: '',
  reflectionChoice: '', reflection: '', improvementChoice: '', aspirationChoice: '', narrative: '', photos: [], layout: 'text-first',
  theme: 'blue', finalSections: null, sample: '', choiceNotes: {}, storyVariant: 0,
  solveChoice: '', statusChoice: '', stageNotes: {}, brief: '', briefEdited: false, checks: {},
  route: '', ownChoices: {}, ...Object.fromEntries(ROUTE_FIELDS.map(key => [key, ''])),
};
const BRIEF_LIMIT = 100;
// 一張 A4 成果：照片 1～3 張。
const maxPhotos = MAX_PHOTOS;
const noteLimit = 50;
const scopedChoices = ['context', 'role', 'aspirationChoice'];
const choiceNoteFields = { sport: 'sport', event: 'event', type: 'type', context: 'context', role: 'role', aspirationChoice: 'aspiration' };
const HEADINGS = {
  overview: '經歷摘要', action: '學習過程', challenge: '遇到的問題', solve: '我怎麼解決',
  outcome: '成果與證據', reflection: '我的反思', improvement: '下次改進', aspiration: '未來期許',
};
const ui = Object.fromEntries(
  ['panel', 'panel-footer', 'paper', 'steps', 'save-status', 'preview-summary', 'layout', 'themes',
    'download-word', 'download-pdf', 'story-variant', 'reset', 'example', 'toast', 'confirm-dialog', 'confirm-title',
    'confirm-message', 'confirm-action', 'sample-dialog', 'sample-description', 'sample-options'].map(id => [id, document.getElementById(id)]),
);

function newDraft(values = {}) {
  return {
    ...defaultState, photos: [], choiceNotes: {}, stageNotes: {}, checks: {}, ownChoices: {},
    storyVariant: Math.floor(Math.random() * STORY_VARIANT_COUNT), ...values,
  };
}

let state = newDraft();
let saveTimer;
let toastTimer;
let saving = Promise.resolve();
let loadingPhotos = false;
let exporting = false;

function escape(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function clean(value) {
  return String(value ?? '').trim();
}

function sentence(value) {
  const text = clean(value).replace(/\s*\n\s*/gu, '');
  if (!text) return '';
  return /[。！？!?…][」』”’）】]*$/u.test(text) ? text : `${text.replace(/[，、,：:；;]+$/u, '')}。`;
}

function allCharacters(text = '') {
  return Array.from(String(text)).length;
}

function sportLabel() {
  return state.sport === 'other'
    ? clean(state.customSport)
    : state.sport === 'general-track' ? '田徑' : getSportProfile(state.sport)?.label ?? '';
}

function eventLabel() {
  const label = getEventLabel(state.sport, state.event);
  return state.sport === 'other' ? sportLabel() || label : label;
}

function activeProfile() {
  const category = getProjectType(state.type);
  return getSportProfile(state.sport) ?? (category?.code ? category : getProjectType('summary'));
}

/* ---------- 寫作路線：做事（學習循環）／得到肯定／參加活動 ---------- */
function routeId() {
  return ROUTE_IDS.includes(state.route) ? state.route : 'cycle';
}

function routeFlow() {
  return getFlow(routeId());
}

function steps() {
  const flow = routeFlow();
  if (!flow) return STEPS;
  return [STEPS[0], ...flow.stages.map(({ key, title, caption, core }) => ({ id: key, title, caption, core })), STEPS.at(-1)];
}

function finalIndex() {
  return steps().length - 1;
}

function stepHasPhotos(index = state.step) {
  const id = steps()[index]?.id;
  return id === 'outcomeChoice' || Boolean(routeFlow()?.stages.find(stage => stage.key === id)?.photos);
}

function checkItems() {
  const flow = routeFlow();
  return flow ? CHECK_ITEMS.map(([key, label]) => [key, key === 'cycle' ? flow.checkLine : label]) : CHECK_ITEMS;
}

function evidenceOptions() {
  return routeFlow()?.evidence ?? EVIDENCE_OPTIONS;
}

function evidenceLabel(id) {
  return getEvidenceLabel(id) || ROUTE_EVIDENCE.find(option => option.id === id)?.label || '';
}

function finalChoices(profile = activeProfile()) {
  const options = getReflectionOptions(state.sport);
  return { ...options, improvement: { ...profile.copy.reflection, ...options.improvement } };
}

function stageOptions(key, profile = activeProfile(), guidance = finalChoices(profile)) {
  return {
    focus: profile.focuses,
    challengeChoice: profile.challenges,
    solveChoice: Object.keys(SOLVE_OPTIONS),
    outcomeChoice: profile.outcomes,
    reflectionChoice: Object.keys(guidance.reflection),
    improvementChoice: Object.keys(guidance.improvement),
    statusChoice: Object.keys(STATUS_OPTIONS),
  }[key] ?? Object.keys(findRouteField(key)?.options ?? {});
}

function noteKey(key) {
  const scope = scopedChoices.includes(key) ? [state.sport, state.event, state.type]
    : key === 'event' ? [state.sport] : [];
  return JSON.stringify([key, ...scope, state[key]]);
}

function choiceNote(key) {
  return state[key] ? sentence(state.choiceNotes[noteKey(key)]) : '';
}

function stageNote(key) {
  return String(state.stageNotes?.[key] ?? '');
}

/* ---------- 選項不夠用：「自己寫」 ---------- */
// 必選的選項不一定剛好符合學生的經歷，可以改成自己寫一個選項。
// 自己寫的文字直接存在 state[key]，並在 ownChoices 標記這一題是自己寫的。
const OWN_MIN = 2;
const OWN_MAX = 40;
const OPTIONAL_OWN = ['role', 'aspirationChoice'];
const OWN_PLACEHOLDER = {
  role: '例如：指導參與者操作無人機',
  focus: '例如：示範無人機起降，再讓參與者自己試飛',
  challengeChoice: '例如：有參與者第一次操作，很怕撞到',
  solveChoice: '例如：先讓他在低空練習穩定懸停',
  outcomeChoice: '例如：參與者都能自己完成起飛和降落',
  reflectionChoice: '例如：教別人時，要先講安全規則',
  improvementChoice: '例如：準備一張步驟圖卡給參與者看',
  aspirationChoice: '例如：考取無人機操作證',
};

function isOwn(key) {
  return Object.hasOwn(state.ownChoices ?? {}, key);
}

// 自己寫的期許常只寫目標（例如「考取無人機操作證」），放進成果時補上「我希望」。
const OWN_PREFIX = { aspirationChoice: '我希望' };

function optionText(key, options) {
  const value = state[key];
  if (!value) return '';
  if (!isOwn(key)) return options?.[value] ?? '';
  const text = clean(value);
  const prefix = OWN_PREFIX[key] && !/^(?:我|希望|期許|未來)/u.test(text) ? OWN_PREFIX[key] : '';
  return sentence(prefix + text);
}

/* ---------- 把點選和短句組成段落 ---------- */
function routeSections() {
  return routeFlow().stages
    .map(stage => ({ id: stage.key, heading: stage.heading, text: routeSectionText(stage, state, stageNote(stage.key)) }))
    .filter(section => section.text);
}

function cycleSections(profile = activeProfile()) {
  if (routeFlow()) return routeSections();
  const guidance = finalChoices(profile);
  const copy = profile.copy ?? {};
  const note = key => sentence(stageNote(key));
  const roleLine = state.role ? `${copy.rolePrefix ?? '我負責'}${state.role}。` : '';
  const setupNotes = ['type', 'sport', 'event', 'context', 'role'].map(choiceNote);
  const parts = {
    action: [roleLine, optionText('focus', copy.focus), note('focus'), ...setupNotes, sentence(state.action), state.mode === 'narrative' ? sentence(state.narrative) : ''],
    challenge: [optionText('challengeChoice', copy.challenge), note('challengeChoice'), sentence(state.challenge)],
    solve: [optionText('solveChoice', SOLVE_OPTIONS), note('solveChoice'), optionText('statusChoice', STATUS_OPTIONS)],
    outcome: [optionText('outcomeChoice', copy.outcome), note('outcomeChoice'), sentence(state.outcome)],
    reflection: [optionText('reflectionChoice', guidance.reflection), note('reflectionChoice'), sentence(state.reflection)],
    improvement: [optionText('improvementChoice', guidance.improvement), note('improvementChoice')],
    aspiration: [optionText('aspirationChoice', guidance.aspiration), choiceNote('aspirationChoice')],
  };
  return Object.entries(parts)
    .map(([id, items]) => ({ id, heading: HEADINGS[id], text: [...new Set(items.filter(Boolean))].join('') }))
    .filter(section => section.text);
}

// 簡述：問題與改進用通順的選項句，解決方法和成果優先用學生自己寫的那一句（比較具體、真實）。
function generatedBrief(variant = state.storyVariant, profile = activeProfile()) {
  if (routeFlow()) return composeRouteBrief(routeId(), state, state.stageNotes ?? {}, variant);
  const own = { solve: 'solveChoice', outcome: 'outcomeChoice' };
  const sections = cycleSections(profile).map(section => {
    const mine = own[section.id] && sentence(stageNote(own[section.id]));
    return mine ? { ...section, text: mine } : section;
  });
  if (!sections.length) return '';
  return composeStory({
    sections,
    sportLabel: sportLabel(),
    eventLabel: eventLabel(),
    contextLabel: getContextLabel(state.context),
    variant,
  });
}

function briefValue() {
  return state.briefEdited ? state.brief : generatedBrief();
}

// 學生自己填的活動名稱，例如「無人機足球體驗志工」：大標題以它為主，不用自動猜的主題。
function activityTitle() {
  const activity = clean(state.activityName);
  if (!activity) return '';
  const category = trackCategory(state.type);
  const subject = state.type === 'custom' ? clean(state.customType) : category?.titleSubject ?? category?.short ?? '';
  return subject && !activity.includes(subject) ? `${subject}｜${activity}` : activity;
}

function categoryLabel() {
  return state.type === 'custom' ? clean(state.customType) : trackCategory(state.type)?.label ?? '';
}

function categoryCode() {
  return state.type === 'custom' ? '' : trackCategory(state.type)?.code ?? '';
}

function report() {
  const profile = activeProfile();
  const code = categoryCode();
  const sport = sportLabel();
  const selectedEvent = eventLabel();
  const contextLabel = getContextLabel(state.context);
  const label = categoryLabel();
  const cycle = !routeFlow();
  const title = clean(state.title) || activityTitle() || (cycle ? '' : routeTitle(routeId(), state)) || generateTitle({
    ...state,
    reflectionChoice: state.reflectionChoice || state.improvementChoice || state.aspirationChoice,
    sportLabel: sport,
    eventLabel: selectedEvent,
    customType: state.type === 'custom' ? state.customType : '',
    categoryLabel: label,
    categorySubject: trackCategory(state.type)?.titleSubject ?? '',
    contextLabel,
  });
  const subject = state.sport === 'sprint' && selectedEvent ? `${selectedEvent}短跑` : selectedEvent || sport;
  const brief = clean(briefValue());
  const sections = state.finalSections ?? [
    ...(brief ? [{ id: 'overview', heading: HEADINGS.overview, text: brief }] : []),
    ...cycleSections(profile),
  ];
  return {
    typeCode: code,
    typeLabel: [code, label].filter(Boolean).join(' '),
    title,
    brief,
    name: clean(state.name),
    department: [...new Set([clean(state.department), ...(cycle ? [subject, contextLabel] : [])].filter(Boolean))].join('　·　'),
    date: clean(state.date),
    sections: sections.map(({ id, heading, text }) => ({ id, heading, text: clean(text) })).filter(section => section.text),
    photos: state.photos.slice(0, maxPhotos).map(photo => ({ ...photo, caption: clean(photo.caption) || evidenceLabel(photo.captionType) })),
    layout: state.layout,
    theme: themes[state.theme] ?? themes.blue,
  };
}

/* ---------- 完成度 ---------- */
function noteReady(key) {
  return countStoryCharacters(stageNote(key)) >= NOTE_MIN;
}

function validChoice(key, profile = activeProfile()) {
  if (isOwn(key)) return countStoryCharacters(clean(state[key])) >= OWN_MIN;
  return stageOptions(key, profile).includes(state[key]);
}

function stepDone() {
  const profile = activeProfile();
  const stage = key => validChoice(key, profile) && noteReady(key);
  const briefLength = allCharacters(clean(briefValue()));
  const flow = routeFlow();
  const basicsDone = ROUTE_IDS.includes(state.route) && Boolean(state.type) && (state.type !== 'custom' || Boolean(clean(state.customType)))
    && (Boolean(flow) || state.sport !== 'other' || Boolean(clean(state.customSport)));
  const finalDone = checkItems().every(([key]) => state.checks?.[key]) && briefLength > 0 && briefLength <= BRIEF_LIMIT;
  if (flow) {
    return [
      basicsDone,
      ...flow.stages.map(item => stage(item.key)
        && (!item.extra?.required || validChoice(item.extra.key, profile))
        && (!item.photos || state.photos.length > 0)),
      finalDone,
    ];
  }
  return [
    basicsDone,
    stage('focus'),
    stage('challengeChoice'),
    stage('solveChoice') && validChoice('statusChoice', profile),
    stage('outcomeChoice') && state.photos.length > 0,
    stage('reflectionChoice'),
    stage('improvementChoice'),
    finalDone,
  ];
}

function percent(done = stepDone()) {
  return Math.round(done.filter(Boolean).length / done.length * 100);
}

function stripMarkup(done = stepDone()) {
  const core = steps().map((step, index) => [step, index]).filter(([step]) => step.core);
  return `<div class="cycle-strip-top"><strong>完成度 ${percent(done)}%</strong><progress value="${percent(done)}" max="100" aria-label="完成度"></progress></div>
    <ol class="cycle-chain" aria-label="${routeFlow() ? '寫作重點' : '學習循環'}">${core.map(([step, index]) => `<li><button type="button" class="cycle-link${done[index] ? ' is-done' : ''}${index === state.step ? ' is-here' : ''}" data-goto="${index}">${done[index] ? '✓ ' : ''}${escape(step.title)}</button></li>`).join('')}</ol>`;
}

function renderNav(done = stepDone()) {
  ui.steps.innerHTML = steps().map((step, index) => `<button class="step${done[index] ? ' is-done' : ''}${step.core ? ' is-core' : ''}" data-step="${index}" type="button"${index === state.step ? ' aria-current="step"' : ''}>
    <span class="step-index">${done[index] && index !== state.step ? '✓' : index + 1}</span><span class="step-label">${escape(step.title)}</span></button>`).join('');
}

function refreshStatus() {
  const done = stepDone();
  renderNav(done);
  const strip = document.getElementById('cycle-strip');
  if (strip) strip.innerHTML = stripMarkup(done);
  const summary = document.getElementById('completion-summary');
  if (summary) summary.innerHTML = completionMarkup(done);
  const briefCount = document.querySelector('[data-brief-count]');
  if (briefCount) {
    const length = allCharacters(clean(briefValue()));
    briefCount.textContent = `已用 ${length}／${BRIEF_LIMIT} 字${length > BRIEF_LIMIT ? '，超過了，請刪短' : ''}`;
    briefCount.classList.toggle('is-over', length > BRIEF_LIMIT);
  }
}

/* ---------- 預覽 ---------- */
function hasMaterial(data = report()) {
  return Boolean(clean(state.title) || data.sections.length || data.photos.length);
}

function hasDraft() {
  return Object.keys(defaultState).some(key => {
    if (key === 'photos') return state.photos.length > 0;
    if (['choiceNotes', 'stageNotes', 'checks', 'ownChoices'].includes(key)) return Object.keys(state[key] ?? {}).length > 0;
    if (key === 'step' || key === 'storyVariant') return false;
    return state[key] !== defaultState[key];
  });
}

function sectionRows(data) {
  if (state.finalSections) return state.finalSections;
  return data.sections.length ? data.sections : [{ id: 'overview', heading: HEADINGS.overview, text: '' }];
}

const renderedMarkup = new WeakMap();
let photoSignature = '';
let photoMarkup = '';

function renderPhotos(photos) {
  const signature = JSON.stringify(photos.map(photo => [photo.id, photo.caption]));
  if (signature === photoSignature) return photoMarkup;
  photoSignature = signature;
  photoMarkup = photos.map(photo => {
    const caption = clean(photo.caption);
    return `<figure class="paper-figure"><img src="${escape(photo.src)}" alt="${escape(caption || '成果照片')}">${caption ? `<figcaption>${escape(caption)}</figcaption>` : ''}</figure>`;
  }).join('');
  return photoMarkup;
}

function preview() {
  const data = report();
  const { sections, photos } = data;
  const done = stepDone();
  const briefLength = allCharacters(data.brief);
  ui['preview-summary'].textContent = sections.length
    ? `完成度 ${percent(done)}%　·　簡述 ${briefLength}／${BRIEF_LIMIT} 字`
    : '點選後同步更新';
  ui['preview-summary'].classList.toggle('over-limit', briefLength > BRIEF_LIMIT);
  for (const title of ui.panel.querySelectorAll('[data-generated-title]')) title.textContent = data.title;
  for (const label of ui.panel.querySelectorAll('[data-title-label]')) label.textContent = clean(state.title) ? '自訂標題' : '自動標題';
  for (const button of ui.panel.querySelectorAll('[data-auto-title]')) button.hidden = !clean(state.title);
  ui['story-variant'].disabled = state.briefEdited || Boolean(state.finalSections) || !data.brief;
  const hasContent = hasMaterial(data);
  const hasTopic = hasContent || Boolean(state.sport || state.type || state.context);
  ui.paper.style.setProperty('--paper-accent', data.theme.accent);
  ui.paper.classList.toggle('paper--empty', !hasContent);
  ui.paper.classList.remove('paper--story-only');
  const meta = [data.name, data.department, data.date].filter(Boolean).join('　·　');
  const text = section => `<section class="paper-section"><h3>${escape(section.heading)}</h3><p>${escape(section.text)}</p></section>`;
  // 和 PDF 用同一份排版：文字欄放不下的段落移到照片下方，再不夠就整份縮小。
  const plan = planA4(data);
  ui.paper.style.setProperty('--fit', String(plan.scale));
  // 照片高度上限和 PDF 一樣，以紙張寬度的比例換算。
  ui.paper.style.setProperty('--photo-max', `${(photoMaxHeight(photos.length, plan.scale) / PAGE_WIDTH * 100).toFixed(2)}cqi`);
  ui.paper.classList.toggle('paper--overflow', !plan.fits);
  if (sections.length && !plan.fits) {
    ui['preview-summary'].textContent += '　·　超過一頁 A4，請刪短內容';
    ui['preview-summary'].classList.add('over-limit');
  } else if (sections.length && plan.scale < 1) {
    ui['preview-summary'].textContent += `　·　字已縮到 ${Math.round(plan.scale * 100)}%，剛好一頁`;
  }
  let left = plan.main.map(text).join('');
  let right = photos.length
    ? `<section class="paper-section"><h3>成果照片</h3>${renderPhotos(photos)}</section>${plan.side.map(text).join('')}`
    : plan.side.map(text).join('');
  if (photos.length && state.layout === 'photo-first') [left, right] = [right, left];
  if (!hasContent) {
    left = `<div class="preview-empty" aria-hidden="true"><span></span><i></i><i></i><i></i><span></span><i></i><i></i></div>`;
    right = `<div class="preview-empty preview-empty--photo" aria-hidden="true"><svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-4 3 2 4-5 5 5"/></svg></div>`;
  }
  const kicker = data.typeLabel || '多元表現';
  const header = `${kicker === data.title ? '' : `<p class="paper-kicker">${escape(kicker)}</p>`}<h2>${escape(hasTopic ? data.title : '你的成果標題')}</h2>${meta ? `<p class="paper-meta">${escape(meta)}</p>` : ''}`;
  if (!ui.paper.children.length) {
    ui.paper.innerHTML = '<header class="paper-header"></header><div class="paper-body"><div class="paper-column"></div><div class="paper-column"></div></div>';
  }
  const [leftColumn, rightColumn] = ui.paper.lastElementChild.children;
  for (const [node, markup] of [[ui.paper.firstElementChild, header], [leftColumn, left], [rightColumn, right]]) {
    if (renderedMarkup.get(node) !== markup) {
      node.innerHTML = markup;
      renderedMarkup.set(node, markup);
    }
  }
  const disabled = !hasContent || exporting || loadingPhotos;
  ui['download-word'].disabled = ui['download-pdf'].disabled = disabled;
  for (const button of ui.panel.querySelectorAll('[data-download]')) button.disabled = disabled;
  ui.layout.value = state.layout;
  for (const button of ui.themes.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(state.theme === button.dataset.theme));
  }
}

function queueSave() {
  ui['save-status'].textContent = '儲存中…';
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(persist, 200);
}

function persist() {
  window.clearTimeout(saveTimer);
  const snapshot = structuredClone(state);
  saving = saving.then(async () => {
    const saved = await saveDraft(snapshot);
    ui['save-status'].textContent = saved ? '草稿已儲存在這部裝置' : '暫時無法儲存草稿';
  });
  return saving;
}

function notify(message) {
  window.clearTimeout(toastTimer);
  ui.toast.hidden = false;
  ui.toast.textContent = message;
  toastTimer = window.setTimeout(() => { ui.toast.hidden = true; }, 4400);
}

/* ---------- 介面元件 ---------- */
function field(key, label, options = {}) {
  const { placeholder = '', max = 80, value = state[key], multiline = false, hint = '' } = options;
  const attributes = `id="field-${key}" data-field="${key}" maxlength="${max}" placeholder="${escape(placeholder)}"${hint ? ` aria-describedby="hint-${key}"` : ''}`;
  return `<div class="field"><label class="field-heading" for="field-${key}">${label}</label>${multiline
    ? `<textarea ${attributes} rows="${options.rows ?? 2}">${escape(value)}</textarea>`
    : `<input ${attributes} type="text" value="${escape(value)}">`}${hint ? `<p class="field-hint" id="hint-${key}">${escape(hint)}</p>` : ''}</div>`;
}

function chips(key, options, labelId, own = false) {
  if (!options?.length) return '';
  const mine = own && isOwn(key);
  const buttons = options.map(option => {
    const { id, label: text } = typeof option === 'string' ? { id: option, label: option } : option;
    return `<button type="button" class="chip" data-choice="${key}" data-value="${escape(id)}" aria-pressed="${!mine && state[key] === id}">${escape(text)}</button>`;
  }).join('');
  const ownButton = own ? `<button type="button" class="chip chip--own" data-own-choice="${key}" aria-pressed="${mine}">✎ 都不符合，自己寫</button>` : '';
  return `<div class="chipset" role="group" aria-labelledby="${labelId}">${buttons}${ownButton}</div>${mine ? ownField(key) : ''}`;
}

function ownField(key) {
  const id = `own-${key}`;
  return `<div class="own-choice">
    <label class="field-heading" for="${id}">用自己的話寫這個選項${OPTIONAL_OWN.includes(key) ? '' : '<span class="required-tag">必填</span>'}</label>
    <input type="text" id="${id}" data-own-input="${key}" maxlength="${OWN_MAX}" value="${escape(state[key])}" placeholder="${escape(OWN_PLACEHOLDER[key] ?? '選項裡沒有合適的？寫一個短句，例如：每週和學長一起檢查工具')}">
    <p class="field-hint">${OWN_MIN}～${OWN_MAX} 字。會和選項一樣放進成果裡。</p>
  </div>`;
}

function optionalNote(key, selected, prompt) {
  if (!selected) return '';
  const id = `choice-note-${key}`;
  const note = String(state.choiceNotes[noteKey(key)] ?? '');
  return `<details class="optional-fields choice-note" data-optional="${escape(noteKey(key))}">
    <summary class="choice-note-label">補充「${escape(selected)}」（選填）</summary>
    <div class="optional-fields-body">
      <label class="sr-only" for="${id}">${escape(selected)}的補充說明</label>
      <textarea id="${id}" data-note-field="${key}" data-note-key="${escape(noteKey(key))}" rows="2" maxlength="200" placeholder="${escape(prompt)}" aria-describedby="${id}-count">${escape(note)}</textarea>
      <div class="choice-note-caption"><span class="choice-note-counter" id="${id}-count" data-note-count>${countStoryCharacters(note)} / ${noteLimit} 字</span></div>
    </div>
  </details>`;
}

function selectionGroup(key, options, label, prompt = '', own = false) {
  if (!options?.length) return '';
  const selected = isOwn(key) ? null : options.find(option => (typeof option === 'string' ? option : option.id) === state[key]);
  const labelId = `label-${key}`;
  return `<div class="selection-group"><span class="selection-heading" id="${labelId}">${label}</span>
    ${chips(key, options, labelId, own)}${optionalNote(key, typeof selected === 'string' ? selected : selected?.label, prompt)}</div>`;
}

function optionalFields(id, summary, body, open = false) {
  return `<details class="optional-fields" data-optional="${escape(id)}"${open ? ' open' : ''}>
    <summary>${summary}</summary><div class="optional-fields-body">${body}</div>
  </details>`;
}

function panelIntro(title, description) {
  return `<h2 class="panel-title" id="panel-title" tabindex="-1">${title}</h2><p class="panel-description">${description}</p>`;
}

function titleCard(data) {
  return `<div class="generated-title"><span class="automatic-label" data-title-label>${clean(state.title) ? '自訂標題' : '自動標題'}</span>
    <strong data-generated-title>${escape(data.title)}</strong></div>`;
}

function exampleBox(example) {
  return example ? `<div class="example-box"><span class="example-tag">範例</span><p>${escape(example)}</p></div>` : '';
}

function stageCounter(key) {
  const length = countStoryCharacters(stageNote(key));
  if (!length) return `0 / ${noteLimit} 字（至少 ${NOTE_MIN} 字）`;
  return `${length} / ${noteLimit} 字${length < NOTE_MIN ? `（至少 ${NOTE_MIN} 字）` : ''}`;
}

function stageNoteField(key, label, help, example) {
  const id = `stage-note-${key}`;
  return `<div class="stage-note">
    <label class="field-heading" for="${id}">${escape(label)}<span class="required-tag">必填</span></label>
    ${help ? `<p class="field-hint stage-help">${escape(help)}</p>` : ''}
    <textarea id="${id}" data-stage-note="${key}" rows="2" maxlength="200" placeholder="${escape(example ? `例如：${example}` : '寫一句你真的做過、看過的事')}" aria-describedby="${id}-count">${escape(stageNote(key))}</textarea>
    <div class="choice-note-caption"><span class="choice-note-counter${noteReady(key) ? ' is-ready' : ''}" id="${id}-count" data-stage-count="${key}">${stageCounter(key)}</span></div>
  </div>`;
}

function contextLine() {
  const category = categoryLabel() && `${categoryCode()} ${categoryLabel()}`.trim();
  const parts = routeFlow()
    ? [getRoute(routeId()).label, category].filter(Boolean)
    : [category, eventLabel() || sportLabel(), getContextLabel(state.context)].filter(Boolean);
  return parts.length ? `<p class="stage-context">這份成果：${escape(parts.join('｜'))}</p>` : '<p class="tip">還沒選多元表現類別。可以先寫，之後回到第 1 步補選。</p>';
}

/* ---------- 第 1 步：選項目 ---------- */
function routePicker() {
  const picked = ROUTE_IDS.includes(state.route) ? getRoute(state.route) : null;
  const cards = ROUTES.map(route => `<button type="button" class="route-choice" data-route="${escape(route.id)}" aria-pressed="${state.route === route.id}">
      <strong>${escape(route.label)}</strong>
      <span class="route-detail">${escape(route.detail)}</span>
      <span class="route-proof">${escape(route.proof)}</span>
    </button>`).join('');
  const flow = picked ? `<p class="route-flow"><span>接下來會寫：</span>${picked.flow.map(item => `<b>${escape(item)}</b>`).join('<i aria-hidden="true">→</i>')}</p>` : '';
  return `<div class="field route-field"><div class="field-heading" id="route-label">這份成果是哪一種？<span class="required-tag">必選</span></div>
      <p class="field-hint route-help">${escape(ROUTE_HELP)}</p>
      ${track.routeTip ? `<p class="tip track-route-tip">${escape(track.routeTip)}</p>` : ''}
      <div class="route-grid" role="group" aria-labelledby="route-label">${cards}</div>
      ${flow}${picked?.tip ? `<p class="tip route-tip">${escape(picked.tip)}</p>` : ''}
    </div>`;
}

function basicsPanel() {
  const route = getRoute(routeId());
  const cycle = !routeFlow();
  const choices = trackCategories().map(type => {
    const suggested = ROUTE_IDS.includes(state.route) && route.recommend.includes(type.id);
    return `<button type="button" class="choice choice--described${suggested ? ' choice--suggested' : ''}" data-choice="type" data-value="${escape(type.id)}" aria-pressed="${state.type === type.id}"><span class="choice-code">${escape(type.code)}</span><span class="choice-text"><strong>${escape(type.label)}</strong><span class="choice-description">${escape(type.desc)}</span></span>${suggested ? '<span class="suggest-tag">建議</span>' : ''}</button>`;
  }).join('');
  const routeTip = ROUTE_IDS.includes(state.route) ? route.categoryTip?.[track.id] : '';
  const sports = SPORT_PROFILES.map(sport => `<button type="button" class="sport-choice" data-choice="sport" data-value="${escape(sport.id)}" aria-pressed="${state.sport === sport.id}"><strong>${escape(sport.label)}</strong><span class="sport-description">${escape(sport.description)}</span></button>`).join('');
  const eventOptions = getEventOptions(state.sport);
  const eventHeading = state.sport === 'sprint' ? '距離（選填）' : '細項（選填）';
  const profile = activeProfile();
  const metadata = `<div class="field-row">
      ${field('name', '姓名', { placeholder: '例如：林同學', max: 32 })}
      ${field('department', '班級或校隊', { placeholder: track.classExample, max: 36 })}
    </div>
    ${field('date', '活動時間', { placeholder: '例如：高二下學期', max: 36 })}`;
  const sportsOn = cycle && track.sports;
  return `${panelIntro('第 1 步｜選這次想記錄的項目', !cycle
    ? '先選這份成果是哪一種，再點多元表現類別。'
    : sportsOn ? '先選這份成果是哪一種，再點多元表現類別、運動項目和場合。沒有運動項目也可以。'
      : '先選這份成果是哪一種，再點多元表現類別和你的角色。')}
    ${routePicker()}
    <div class="field"><div class="field-heading" id="activity-label">${escape(track.name)}多元表現類別（代碼 ${escape(track.codeRange)}）<span class="required-tag">必選</span></div>
      <p class="field-hint type-hint">${escape(routeTip || track.typeHint)}</p>
      <p class="field-hint code-note">${escape(track.codeNote)}</p>
      <div class="choice-grid" role="group" aria-labelledby="activity-label">${choices}<button type="button" class="choice choice--custom" data-choice="type" data-value="custom" aria-pressed="${state.type === 'custom'}"><strong>自訂類別</strong></button></div>
      ${state.type === 'custom' ? field('customType', '自訂類別', { placeholder: '例如：校隊訓練紀錄', max: 35 }) : ''}
      ${state.type === 'summary' ? `<p class="tip">${escape(track.summaryTip)}</p>` : ''}
      ${optionalNote('type', state.type === 'custom' ? '自訂類別' : trackCategory(state.type)?.label, '例如：這是校慶的班際競賽')}
    </div>
    ${field('activityName', '活動或成果名稱（建議填寫，會變成大標題）', { placeholder: '例如：無人機足球體驗志工', max: 30, hint: '寫你實際參加的活動、比賽或證照名稱。沒填的話，系統會依你點的選項自動取標題。' })}
    ${titleCard(report())}
    ${optionalFields('title-step1', '想整個標題自己寫？（選填）', `${field('title', '自訂完整標題', { placeholder: '例如：無人機足球體驗志工｜教學弟妹安全起飛', max: 64 })}
      <button class="button button--quiet" type="button" data-auto-title ${clean(state.title) ? '' : 'hidden'}>使用自動標題</button>`, Boolean(clean(state.title)))}
    ${sportsOn ? `<div class="field sport-field"><div class="field-heading" id="sport-label">運動項目（選填）</div>
      <div class="sport-grid" role="group" aria-labelledby="sport-label">${sports}</div>
      ${state.sport === 'other' ? field('customSport', '自訂運動項目', { placeholder: '例如：羽球雙打', max: 35 }) : ''}
      ${optionalNote('sport', getSportProfile(state.sport)?.label, '例如：我從高一開始練習這個項目')}
      ${eventOptions.length ? `<div class="event-options"><div class="field-heading" id="label-event">${eventHeading}</div>${chips('event', eventOptions, 'label-event')}${optionalNote('event', getEventLabel(state.sport, state.event), '例如：我這次特別留意前 30 公尺')}</div>` : ''}
    </div>
    ${state.sport ? selectionGroup('context', CONTEXT_OPTIONS, '這次的場合（選填）', '例如：校內測驗在下雨後的跑道進行') : ''}` : ''}
    ${cycle ? selectionGroup('role', profile.roles, '我的角色（選填）', sportsOn ? '例如：我是負責交棒的第二棒' : '例如：我負責量測和紀錄數據', true) : ''}
    ${optionalFields('metadata', '姓名、班級、活動時間（建議填寫，會印在成果上）', metadata, Boolean(state.name || state.department || state.date))}`;
}

/* ---------- 第 2～7 步：學習循環 ---------- */
function stagePanel(key) {
  const index = STEPS.findIndex(step => step.id === key);
  const stage = STAGES[key];
  const profile = activeProfile();
  const guidance = finalChoices(profile);
  const { help, example } = stageExample(key, profile, guidance);
  const labelId = `label-${key}`;
  let before = '';
  let after = '';
  if (key === 'solveChoice') {
    const problem = state.challengeChoice ? `${state.challengeChoice}${stageNote('challengeChoice') ? `：${clean(stageNote('challengeChoice'))}` : ''}` : '';
    if (problem) before = `<p class="tip recall">你寫的問題是「${escape(problem)}」</p>`;
    after = `<div class="selection-group"><span class="selection-heading" id="label-statusChoice">問題解決了多少？（點一個）<span class="required-tag">必選</span></span>
      ${chips('statusChoice', Object.keys(STATUS_OPTIONS), 'label-statusChoice', true)}<p class="field-hint">誠實點選就好。還沒完全解決，下次改進的步驟會用到。</p></div>`;
  }
  if (key === 'challengeChoice') {
    before = `<div class="tip route-switch"><p>這份成果其實是<b>得獎、獎學金、表揚</b>，或是<b>參加講座、營隊、參訪</b>，沒有真的遇到問題？不用硬寫一個問題，換一種寫法：</p>
      <div class="route-switch-actions"><button type="button" class="button button--outline" data-route-switch="honor">改成「我得到一份肯定」</button>
      <button type="button" class="button button--outline" data-route-switch="experience">改成「我參加了一個活動」</button></div></div>`;
  }
  if (key === 'outcomeChoice') after = photoBlock();
  if (key === 'improvementChoice') {
    const recall = [
      state.challengeChoice && `問題：${state.challengeChoice}`,
      state.statusChoice && state.statusChoice !== '問題解決了' && state.statusChoice,
      state.reflectionChoice && `發現：${state.reflectionChoice}`,
    ].filter(Boolean).join('；');
    if (recall) before = `<p class="tip recall">根據你前面寫的（${escape(recall)}），下次要改哪裡？</p>`;
    after = selectionGroup('aspirationChoice', Object.keys(guidance.aspiration), '我的期許（選填）', guidance.prompts.aspiration, true);
  }
  return `${panelIntro(`第 ${index + 1} 步｜${stage.title}`, stage.lead)}
    ${contextLine()}${before}
    <div class="selection-group stage-choice"><span class="selection-heading" id="${labelId}">${escape(stage.chipLabel)}<span class="required-tag">必選</span></span>
      ${chips(key, stageOptions(key, profile, guidance), labelId, true)}</div>
    ${stageNoteField(key, stage.noteLabel, help, example)}
    ${exampleBox(example)}
    ${after}`;
}

function routeStagePanel(stage, index) {
  const labelId = `label-${stage.key}`;
  const extra = stage.extra ? `<div class="selection-group route-extra"><span class="selection-heading" id="label-${stage.extra.key}">${escape(stage.extra.label)}${stage.extra.required ? '<span class="required-tag">必選</span>' : ''}</span>
      ${stage.extra.hint ? `<p class="field-hint extra-hint">${escape(stage.extra.hint)}</p>` : ''}
      ${chips(stage.extra.key, Object.keys(stage.extra.options), `label-${stage.extra.key}`, true)}</div>` : '';
  return `${panelIntro(`第 ${index + 1} 步｜${escape(stage.panelTitle)}`, escape(stage.lead))}
    ${contextLine()}${extra}
    <div class="selection-group stage-choice"><span class="selection-heading" id="${labelId}">${escape(stage.chipLabel)}<span class="required-tag">必選</span></span>
      ${chips(stage.key, Object.keys(stage.options), labelId, true)}</div>
    ${stageNoteField(stage.key, stage.noteLabel, stage.help, stage.example)}
    ${exampleBox(stage.example)}
    ${stage.photos ? photoBlock() : ''}`;
}

function photoCards() {
  const captionPrompt = routeFlow()?.captionPrompt ?? getSportProfile(state.sport)?.prompts.caption ?? '例如：我負責的活動或拍攝位置';
  return state.photos.map((photo, index) => `<div class="photo-item">
    <img class="photo-thumb" src="${escape(photo.src)}" alt="">
    <div class="photo-info field"><label class="field-heading" for="caption-type-${index}">照片 ${index + 1} 圖說</label>
      <select id="caption-type-${index}" data-caption-type="${index}">
        <option value="">不加圖說</option>
        ${evidenceOptions().map(option => `<option value="${option.id}" ${photo.captionType === option.id ? 'selected' : ''}>${option.label}</option>`).join('')}
      </select>
      ${optionalFields(`caption-${photo.id}`, '自訂圖說（選填）', `<label class="sr-only" for="caption-${index}">自訂照片 ${index + 1} 圖說</label>
        <input type="text" id="caption-${index}" data-caption="${index}" maxlength="110" value="${escape(photo.caption)}" placeholder="${escape(captionPrompt)}">`)}
    </div>
    <div class="photo-actions">
      <button class="icon-button" type="button" data-photo="up" data-index="${index}" aria-label="上移照片 ${index + 1}" ${index === 0 ? 'disabled' : ''}>上移</button>
      <button class="icon-button" type="button" data-photo="down" data-index="${index}" aria-label="下移照片 ${index + 1}" ${index === state.photos.length - 1 ? 'disabled' : ''}>下移</button>
      <button class="icon-button" type="button" data-photo="remove" data-index="${index}" aria-label="移除照片 ${index + 1}">×</button>
    </div></div>`).join('');
}

function photoBlock() {
  return `<div class="field">
      <div class="field-heading">放上照片或證明 <span class="required-tag">至少 1 張</span> <span class="field-hint">（${state.photos.length} / ${maxPhotos}）</span></div>
      <p class="field-hint">${escape(routeFlow()?.photoHint ?? '成績單、獎狀、訓練紀錄表、比賽或練習照片都可以。成果只放 1～3 張，才排得進一張 A4。別人的臉要遮住。')}</p>
      <button class="photo-drop" type="button" data-upload ${loadingPhotos || state.photos.length >= maxPhotos ? 'disabled' : ''}>
        <span class="upload-icon" aria-hidden="true">+</span><strong>${loadingPhotos ? '正在處理照片…' : '選取照片或拖曳到這裡'}</strong>
        <span>每張 35 MB 以內，建議使用 JPG、PNG 或 WebP</span></button>
      <input type="file" id="photo-input" accept="image/*" multiple hidden>
      <div class="photo-list">${photoCards()}</div>
    </div>`;
}

/* ---------- 第 8 步：完成下載 ---------- */
function completionMarkup(done = stepDone()) {
  const list = steps();
  const core = list.map((step, index) => [step, index]).filter(([step]) => step.core);
  const others = list.map((step, index) => [step, index]).filter(([step, index]) => !step.core && index !== finalIndex());
  return `<div class="completion-top"><h3>完成度 ${percent(done)}%</h3><progress value="${percent(done)}" max="100" aria-label="完成度"></progress></div>
    <p class="completion-label">${escape(routeFlow()?.completionLabel ?? '學習循環（五個都要完成）')}</p>
    <ol class="completion-chain">${core.map(([step, index]) => `<li><button type="button" class="completion-item${done[index] ? ' is-done' : ''}" data-goto="${index}"><span class="completion-mark">${done[index] ? '✓' : '!'}</span><strong>${escape(step.title)}</strong><small>${done[index] ? '完成' : '待補，點我回去寫'}</small></button></li>`).join('')}</ol>
    <p class="completion-label">其他必填</p>
    <div class="completion-others">${others.map(([step, index]) => `<button type="button" class="completion-chip${done[index] ? ' is-done' : ''}" data-goto="${index}">${done[index] ? '✓ ' : ''}${escape(step.title)}${done[index] ? '' : '（待補）'}</button>`).join('')}</div>`;
}

function finalPanel() {
  const data = report();
  const brief = briefValue();
  const edits = `${field('title', '自訂成果標題', { placeholder: data.title, max: 64 })}
    <button class="button button--quiet" type="button" data-auto-title ${clean(state.title) ? '' : 'hidden'}>使用自動標題</button>
    <div class="final-header"><div><h3>定稿內文</h3><p class="field-hint">可直接修改每一段。改過以後，前面的點選不會再自動更新這裡。</p></div>
    <button class="button button--quiet" type="button" data-regenerate ${state.finalSections ? '' : 'disabled'}>重新套用選項</button></div>
    ${sectionRows(data).map((section, index) => `<div class="field">
      <label class="field-heading" for="final-${index}">${escape(section.heading)}</label>
      <textarea id="final-${index}" data-final="${index}" rows="2" maxlength="1600">${escape(section.text)}</textarea>
    </div>`).join('')}`;
  const length = allCharacters(clean(brief));
  return `${panelIntro(`第 ${finalIndex() + 1} 步｜完成下載`, '檢查完成度、複製 100 字簡述、做最後檢查，再下載 PDF 上傳。')}
    <section class="completion" id="completion-summary" aria-label="完成度">${completionMarkup()}</section>
    ${titleCard(data)}
    ${routeFlow() && !clean(state.title) ? `<p class="field-hint title-tip">${escape(routeFlow().titleTip)}</p>` : ''}
    <div class="field brief-field">
      <label class="field-heading" for="brief-box">上傳用的 100 字簡述<span class="required-tag">必填</span></label>
      <p class="field-hint">系統已經幫你寫好，會放在成果最上面的「經歷摘要」。可以修改，但不能超過 100 字（標點、空白都算）。</p>
      <textarea id="brief-box" data-brief rows="4" maxlength="300" placeholder="把前面的步驟填完，這裡會自動產生。">${escape(brief)}</textarea>
      <div class="brief-row"><span class="brief-count${length > BRIEF_LIMIT ? ' is-over' : ''}" data-brief-count>已用 ${length}／${BRIEF_LIMIT} 字${length > BRIEF_LIMIT ? '，超過了，請刪短' : ''}</span>
        <span class="brief-actions">
          <button class="button button--outline" type="button" data-brief-variant ${state.briefEdited ? 'disabled' : ''}>換個寫法</button>
          <button class="button button--outline" type="button" data-brief-reset ${state.briefEdited ? '' : 'hidden'}>重新產生</button>
          <button class="button button--primary" type="button" data-brief-copy>複製簡述</button>
        </span></div>
    </div>
    <div class="field"><div class="field-heading" id="checks-label">上傳前最後檢查（每一項都做到才打勾）</div>
      <ul class="check-list" aria-labelledby="checks-label">${checkItems().map(([key, label]) => `<li><label><input type="checkbox" data-check="${key}" ${state.checks?.[key] ? 'checked' : ''}><span>${escape(label)}</span></label></li>`).join('')}</ul>
    </div>
    <div class="field"><div class="field-heading">學習歷程系統的多元表現上傳規定</div>
      <table class="spec-table"><tbody>${UPLOAD_SPECS.map(([name, rule]) => `<tr><th scope="row">${escape(name)}</th><td>${escape(rule)}</td></tr>`).join('')}</tbody></table>
    </div>
    <div class="final-downloads">
      <button class="button button--primary" type="button" data-download="pdf">下載 PDF（上傳用）</button>
      <button class="button button--outline" type="button" data-download="word">下載 Word（想再修改）</button>
    </div>
    ${state.mode === 'narrative' && clean(state.narrative) ? '<p class="tip">舊版草稿的自行敘述已放進「學習過程」段落，可在下方定稿區修改。</p>' : ''}
    ${optionalFields('final', '修改標題和內文（選填）', edits, Boolean(state.finalSections || state.title))}`;
}

function panelFor(index) {
  const last = finalIndex();
  if (index === 0) return basicsPanel;
  if (index === last) return finalPanel;
  const flow = routeFlow();
  if (flow) return flow.stages[index - 1] ? () => routeStagePanel(flow.stages[index - 1], index) : null;
  return STAGE_KEYS[index - 1] ? () => stagePanel(STAGE_KEYS[index - 1]) : null;
}

function renderPanel() {
  const openDetails = new Set(Array.from(ui.panel.querySelectorAll('details[open]'), item => item.dataset.optional));
  const sampleNote = state.sample ? '<p class="sample-note tip">示範草稿（人物和數字都是虛構的，也沒有照片）。看懂之後，請按右上角「清空草稿」，再寫自己真的做過的經歷。</p>' : '';
  const done = stepDone();
  const strip = state.step === finalIndex() ? '' : `<div class="cycle-strip" id="cycle-strip">${stripMarkup(done)}</div>`;
  ui.panel.innerHTML = `${strip}${sampleNote}${panelFor(state.step)()}`;
  for (const details of ui.panel.querySelectorAll('details')) {
    if (openDetails.has(details.dataset.optional)) details.open = true;
  }
  renderNav(done);
  const list = steps();
  ui['panel-footer'].innerHTML = `<span class="step-progress">步驟 ${state.step + 1} / ${list.length}</span><div class="panel-actions">
    ${state.step > 0 ? '<button class="button button--outline" data-prev type="button">上一步</button>' : ''}
    ${state.step < finalIndex() ? `<button class="button button--primary" data-next type="button">下一步・${escape(list[state.step + 1].title)}</button>` : '<button class="button button--primary" data-preview type="button">查看預覽</button>'}</div>`;
}

function setStep(next) {
  if (next === state.step || !panelFor(next)) return;
  state.step = next;
  renderPanel();
  queueSave();
  document.getElementById('panel-title').focus({ preventScroll: true });
  ui.steps.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

function commit() {
  preview();
  refreshStatus();
  queueSave();
}

function resetProfileChoices() {
  // 自己寫的選項不受類別或運動項目影響，保留。
  for (const key of ['focus', 'challengeChoice', 'outcomeChoice', 'reflectionChoice', 'improvementChoice', 'aspirationChoice']) {
    if (!isOwn(key)) state[key] = '';
  }
}

async function setRoute(next, jumpTo = null) {
  if (!ROUTE_IDS.includes(next)) return;
  if (next === state.route) {
    if (jumpTo !== null) setStep(jumpTo);
    return;
  }
  if ((state.finalSections || state.briefEdited) && !await confirmAction(
    '換一種寫法？', '定稿區和簡述裡你改過的文字，會依新的寫法重新產生。前面點選的選項和寫的句子都會保留。', '換寫法',
  )) return;
  state.route = next;
  state.finalSections = null;
  state.briefEdited = false;
  state.brief = '';
  state.checks = { ...state.checks, cycle: false };
  if (jumpTo !== null) state.step = jumpTo;
  renderPanel();
  commit();
  const picked = ui.panel.querySelector(`[data-route="${next}"]`);
  if (jumpTo !== null) {
    document.getElementById('panel-title')?.focus({ preventScroll: true });
    ui.steps.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    notify(`已換成「${getRoute(next).label}」。原本寫的內容都還在。確認類別後，按「下一步」開始寫。`);
  } else {
    picked?.focus({ preventScroll: true });
  }
}

function selectChoice(button) {
  const { choice: key, value } = button.dataset;
  const oldProfile = activeProfile();
  if (isOwn(key)) {
    delete state.ownChoices[key];
    state[key] = '';
  }
  if (key === 'sport') {
    state.event = '';
    state.context = '';
  }
  state[key] = state[key] === value ? '' : value;
  if (['type', 'sport'].includes(key) && activeProfile() !== oldProfile) {
    if (oldProfile?.roles.includes(state.role)) state.role = '';
    resetProfileChoices();
  }
  renderPanel();
  const replacement = Array.from(ui.panel.querySelectorAll('[data-choice]')).find(candidate =>
    candidate.dataset.choice === key && candidate.dataset.value === value);
  replacement?.focus({ preventScroll: true });
  commit();
}

function selectOwn(key) {
  state.ownChoices = { ...state.ownChoices };
  if (isOwn(key)) {
    delete state.ownChoices[key];
    state[key] = '';
  } else {
    state.ownChoices[key] = true;
    state[key] = '';
  }
  renderPanel();
  (document.getElementById(`own-${key}`) ?? ui.panel.querySelector(`[data-own-choice="${key}"]`))?.focus({ preventScroll: true });
  commit();
}

async function addPhotos(files) {
  if (loadingPhotos || !files.length) return;
  const remaining = maxPhotos - state.photos.length;
  if (remaining <= 0) {
    notify(`最多可加入 ${maxPhotos} 張照片。`);
    return;
  }
  loadingPhotos = true;
  renderPanel();
  preview();
  const errors = [];
  let added = 0;
  for (const file of Array.from(files).slice(0, remaining)) {
    try {
      state.photos.push(await preparePhoto(file));
      added += 1;
    } catch (error) {
      errors.push(error.message);
    }
  }
  loadingPhotos = false;
  if (stepHasPhotos()) renderPanel();
  commit();
  if (errors.length || files.length > remaining) {
    notify([`已加入 ${added} 張`, ...new Set(errors), files.length > remaining ? `最多 ${maxPhotos} 張` : ''].filter(Boolean).join('。'));
  } else {
    notify(`已加入 ${added} 張照片。`);
  }
}

function updatePhoto(button) {
  if (loadingPhotos) return;
  const index = Number(button.dataset.index);
  if (button.dataset.photo === 'remove') state.photos.splice(index, 1);
  else {
    const target = index + (button.dataset.photo === 'up' ? -1 : 1);
    if (!state.photos[target]) return;
    [state.photos[index], state.photos[target]] = [state.photos[target], state.photos[index]];
  }
  renderPanel();
  commit();
}

function confirmAction(title, message, action) {
  ui['confirm-title'].textContent = title;
  ui['confirm-message'].textContent = message;
  ui['confirm-action'].textContent = action;
  return new Promise(resolve => {
    const dialog = ui['confirm-dialog'];
    dialog.returnValue = '';
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
    dialog.showModal();
  });
}

async function download(kind) {
  if (!hasMaterial() || exporting) return;
  const data = report();
  exporting = true;
  const button = ui[`download-${kind}`];
  const original = button.textContent;
  button.textContent = '產生檔案中…';
  preview();
  try {
    await (kind === 'word' ? downloadDocx(data) : downloadPdf(data));
    notify(`已下載 ${kind === 'word' ? 'Word' : 'PDF'}。${stepDone().every(Boolean) ? '' : '提醒：完成度還沒到 100%。'}`);
  } catch (error) {
    console.error(error);
    notify('匯出失敗，請稍後再試。');
  } finally {
    exporting = false;
    button.textContent = original;
    preview();
  }
}

function limitNote(text, limit) {
  let result = '';
  let count = 0;
  for (const character of text) {
    if (!/\s/u.test(character) && ++count > limit) break;
    result += character;
  }
  return result;
}

function capInput(input) {
  if (countStoryCharacters(input.value) <= noteLimit) return;
  const end = input.selectionEnd ?? input.value.length;
  const tail = limitNote(input.value.slice(end), noteLimit);
  const head = limitNote(input.value.slice(0, end), noteLimit - countStoryCharacters(tail));
  input.value = head + tail;
  input.setSelectionRange?.(head.length, head.length);
}

function updateChoiceNote(input) {
  capInput(input);
  const key = input.dataset.noteKey;
  if (clean(input.value)) state.choiceNotes[key] = input.value;
  else delete state.choiceNotes[key];
  input.closest('.choice-note').querySelector('[data-note-count]').textContent = `${countStoryCharacters(input.value)} / ${noteLimit} 字`;
  commit();
}

function updateStageNote(input) {
  capInput(input);
  const key = input.dataset.stageNote;
  state.stageNotes = { ...state.stageNotes, [key]: input.value };
  const counter = ui.panel.querySelector(`[data-stage-count="${key}"]`);
  if (counter) {
    counter.textContent = stageCounter(key);
    counter.classList.toggle('is-ready', noteReady(key));
  }
  commit();
}

function changeStory() {
  if (state.briefEdited || state.finalSections) return;
  const current = generatedBrief();
  for (let offset = 1; offset < STORY_VARIANT_COUNT; offset += 1) {
    const next = (state.storyVariant + offset) % STORY_VARIANT_COUNT;
    const candidate = generatedBrief(next);
    if (candidate && candidate !== current) {
      state.storyVariant = next;
      const box = ui.panel.querySelector('[data-brief]');
      if (box) box.value = candidate;
      commit();
      notify('已換一種寫法。');
      return;
    }
  }
  notify('已保留這段寫法。');
}

async function copyBrief() {
  const text = clean(briefValue());
  if (!text) {
    notify('簡述還是空的，先把前面的步驟填完。');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    notify('已複製簡述，可以貼到學習歷程系統的「簡述」欄。');
  } catch {
    ui.panel.querySelector('[data-brief]')?.select();
    notify('請按 Ctrl＋C（手機長按）複製選取的簡述。');
  }
}

ui['story-variant'].addEventListener('click', changeStory);
ui.panel.addEventListener('compositionend', event => {
  if (event.target.dataset.noteField) updateChoiceNote(event.target);
  if (event.target.dataset.stageNote) updateStageNote(event.target);
});
ui.panel.addEventListener('submit', event => event.preventDefault());
ui.panel.addEventListener('input', event => {
  const input = event.target;
  if (input.dataset.noteField) {
    if (!event.isComposing) updateChoiceNote(input);
    return;
  }
  if (input.dataset.stageNote) {
    if (!event.isComposing) updateStageNote(input);
    return;
  }
  if (input.dataset.ownInput) {
    state[input.dataset.ownInput] = input.value;
  } else if (input.hasAttribute('data-brief')) {
    state.brief = input.value;
    state.briefEdited = true;
    ui.panel.querySelector('[data-brief-reset]')?.removeAttribute('hidden');
    const variant = ui.panel.querySelector('[data-brief-variant]');
    if (variant) variant.disabled = true;
  } else if (input.dataset.field) {
    state[input.dataset.field] = input.value;
  } else if (input.dataset.caption !== undefined) {
    state.photos[Number(input.dataset.caption)].caption = input.value;
  } else if (input.dataset.final !== undefined) {
    state.finalSections ??= structuredClone(sectionRows(report()));
    state.finalSections[Number(input.dataset.final)].text = input.value;
    ui.panel.querySelector('[data-regenerate]').disabled = false;
  } else return;
  commit();
});
ui.panel.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.choice) selectChoice(button);
  if (button.dataset.ownChoice) selectOwn(button.dataset.ownChoice);
  if (button.dataset.route) void setRoute(button.dataset.route);
  if (button.dataset.routeSwitch) void setRoute(button.dataset.routeSwitch, 0);
  if (button.dataset.goto !== undefined) setStep(Number(button.dataset.goto));
  if (button.hasAttribute('data-upload')) document.getElementById('photo-input').click();
  if (button.dataset.photo) updatePhoto(button);
  if (button.dataset.download) void download(button.dataset.download);
  if (button.hasAttribute('data-brief-variant')) changeStory();
  if (button.hasAttribute('data-brief-copy')) void copyBrief();
  if (button.hasAttribute('data-brief-reset')) {
    state.brief = '';
    state.briefEdited = false;
    renderPanel();
    commit();
    notify('已重新產生簡述。');
  }
  if (button.hasAttribute('data-auto-title')) {
    state.title = '';
    renderPanel();
    commit();
    document.getElementById('field-title')?.focus({ preventScroll: true });
  }
  if (button.hasAttribute('data-regenerate') && await confirmAction(
    '重新套用選項？', '定稿內文將依目前的選項重新產生。', '重新套用',
  )) {
    state.finalSections = null;
    renderPanel();
    commit();
  }
});
ui.panel.addEventListener('change', event => {
  const input = event.target;
  if (input.id === 'photo-input') void addPhotos(input.files);
  if (input.dataset.check) {
    state.checks = { ...state.checks, [input.dataset.check]: input.checked };
    commit();
  }
  if (input.dataset.captionType !== undefined) {
    state.photos[Number(input.dataset.captionType)].captionType = input.value;
    commit();
  }
});
for (const type of ['dragover', 'dragleave', 'drop']) {
  ui.panel.addEventListener(type, event => {
    const drop = event.target.closest('.photo-drop');
    if (!drop) return;
    event.preventDefault();
    drop.classList.toggle('is-dragging', type === 'dragover');
    if (type === 'drop') void addPhotos(event.dataTransfer.files);
  });
}
ui.steps.addEventListener('click', event => {
  const button = event.target.closest('[data-step]');
  if (button) setStep(Number(button.dataset.step));
});
ui['panel-footer'].addEventListener('click', event => {
  if (event.target.closest('[data-next]')) setStep(state.step + 1);
  if (event.target.closest('[data-prev]')) setStep(state.step - 1);
  if (event.target.closest('[data-preview]')) {
    const previewCard = ui.paper.closest('.preview');
    previewCard.scrollIntoView({ block: 'start', behavior: 'instant' });
    ui.paper.parentElement.focus({ preventScroll: true });
  }
});
ui.layout.addEventListener('change', () => { state.layout = ui.layout.value; commit(); });
ui.themes.addEventListener('click', event => {
  const button = event.target.closest('[data-theme]');
  if (button) { state.theme = button.dataset.theme; commit(); }
});
ui['download-word'].addEventListener('click', () => void download('word'));
ui['download-pdf'].addEventListener('click', () => void download('pdf'));
ui.reset.addEventListener('click', async () => {
  if (!hasDraft()) { notify('目前沒有草稿。'); return; }
  if (loadingPhotos) return;
  if (!await confirmAction('清空這份草稿？', '目前的文字與照片將從這部裝置移除。', '清空草稿')) return;
  window.clearTimeout(saveTimer);
  await saving;
  await clearDraft();
  state = newDraft();
  renderPanel();
  preview();
  ui['save-status'].textContent = '草稿儲存在這部裝置';
  notify('草稿已清空。');
});
// 高職版沒有運動項目，也不放以運動項目為主的範例。
const trackExamples = EXAMPLES.filter(example => (!example.tracks || example.tracks.includes(track.id))
  && (track.sports || !example.draft?.sport)).map(example => {
  const draft = { ...example.draft, ...example.trackDraft?.[track.id] };
  const tag = draft.type === 'custom' ? clean(draft.customType) : categoryTag(draft.type);
  return { ...example, draft, label: [example.title, tag].filter(Boolean).join('｜') };
});
ui['sample-options'].innerHTML = trackExamples.map(example => `<button class="sample-option" value="${escape(example.id)}">
  <strong>${escape(example.label)}</strong><span>${escape(example.detail)}</span>
</button>`).join('');
ui.example.addEventListener('click', () => {
  if (loadingPhotos) return;
  const dialog = ui['sample-dialog'];
  dialog.returnValue = '';
  ui['sample-description'].textContent = hasDraft()
    ? '選擇範例會取代目前的草稿。範例的人物和數字都是虛構的。'
    : '選一份範例，看每一步怎麼點選、怎麼寫一句話。範例的人物和數字都是虛構的。';
  dialog.showModal();
});
ui['sample-dialog'].addEventListener('close', () => {
  const sample = trackExamples.find(example => example.id === ui['sample-dialog'].returnValue);
  if (!sample) return;
  state = newDraft({ ...structuredClone(sample.draft), step: 1, sample: sample.id });
  renderPanel();
  commit();
  document.getElementById('panel-title').focus({ preventScroll: true });
  ui.steps.scrollIntoView({ block: 'nearest', behavior: 'instant' });
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && hasDraft()) void persist();
});

/* ---------- 讀取舊草稿 ---------- */
function migrate() {
  if (!Array.isArray(state.photos)) state.photos = [];
  for (const key of ['choiceNotes', 'stageNotes', 'checks', 'ownChoices']) {
    if (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key])) state[key] = {};
  }
  if (!Number.isInteger(state.storyVariant) || state.storyVariant < 0 || state.storyVariant >= STORY_VARIANT_COUNT) state.storyVariant = 0;
  if (!state.improvementChoice && activeProfile().reflections.includes(state.reflectionChoice)) {
    state.improvementChoice = state.reflectionChoice;
    state.reflectionChoice = '';
  }
  // 舊版把短句存在每個選項底下，現在改存在每一步。
  for (const key of STAGE_KEYS) {
    if (clean(state.stageNotes[key]) || !state[key]) continue;
    const oldKey = JSON.stringify([key, state.sport, state.event, state.type, state[key]]);
    if (clean(state.choiceNotes[oldKey])) state.stageNotes[key] = state.choiceNotes[oldKey];
  }
  if (state.type && state.type !== 'custom' && !trackCategory(state.type)) state.type = '';
  if (typeof state.brief !== 'string') state.brief = '';
  state.briefEdited = state.briefEdited === true && Boolean(clean(state.brief));
  // 舊草稿沒有「寫作路線」：已經點過學習循環的選項，就視為「我做了一件事」。
  if (!ROUTE_IDS.includes(state.route)) {
    state.route = STAGE_KEYS.some(key => state[key]) || clean(state.action) ? 'cycle' : '';
  }
  for (const key of ROUTE_FIELDS) if (typeof state[key] !== 'string') state[key] = '';
  // 高職版不顯示運動項目：舊草稿裡的運動項目拿掉。
  if (!track.sports && state.sport) {
    for (const key of ['sport', 'customSport', 'event', 'context']) state[key] = '';
  }
  // 點過、但現在選項裡沒有的（例如運動項目拿掉後），改成「自己寫」，學生寫過的內容不會不見。
  for (const key of [...STAGE_KEYS, 'statusChoice', ...ROUTE_FIELDS]) {
    if (state[key] && !isOwn(key) && !stageOptions(key).includes(state[key])) state.ownChoices[key] = true;
  }
  for (const key of Object.keys(state.ownChoices)) {
    if (typeof state[key] !== 'string') delete state.ownChoices[key];
  }
  if (!Number.isInteger(state.step) || !panelFor(state.step)) state.step = 0;
}

const saved = await loadDraft();
if (saved && typeof saved === 'object') state = newDraft(saved);
migrate();
if (saved) ui['save-status'].textContent = '草稿已儲存在這部裝置';
renderPanel();
preview();
