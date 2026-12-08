export const STORY_LIMIT = 100;
const NOTE_LIMIT = 50;

const orders = [
  ['action', 'challenge', 'solve', 'outcome', 'improvement', 'reflection', 'aspiration'],
  ['challenge', 'solve', 'action', 'outcome', 'improvement', 'reflection', 'aspiration'],
  ['action', 'challenge', 'solve', 'outcome', 'reflection', 'improvement', 'aspiration'],
  ['challenge', 'action', 'solve', 'outcome', 'improvement', 'reflection', 'aspiration'],
  ['action', 'challenge', 'solve', 'outcome', 'improvement', 'aspiration', 'reflection'],
  ['challenge', 'action', 'solve', 'outcome', 'improvement', 'aspiration', 'reflection'],
];

export const STORY_VARIANT_COUNT = orders.length;

const setup = ['overview', 'type', 'sport', 'event', 'context', 'role'];
const notePriority = ['outcome', 'solve', 'improvement', 'reflection', 'aspiration', 'action', 'challenge', 'event', 'context', 'sport', 'role', 'type'];
const copyPriority = ['challenge', 'solve', 'outcome', 'improvement', 'action', 'reflection', 'aspiration', 'overview', 'role'];
const past = new Set(['challenge', 'solve', 'action', 'outcome']);
const future = new Set(['reflection', 'improvement', 'aspiration']);

export function countStoryCharacters(text = '') {
  return Array.from(text.replace(/\s/gu, '')).length;
}

const narrativePhrases = new Map([
  ['進入加速段時，我的前幾步長短不一', '一進入加速段，我的前幾步就長短不一'],
  ['我分段練習從起跑到前段加速', '我把起跑到前段加速拆開來練'],
  ['下次我會先比對同一段距離的秒數，看看變化出現在哪裡', '下次我會對照同一段距離的秒數，看看差異出在哪裡'],
  ['聽到發令後，我幾次起跑的時間點不一致', '發令聲一響，我幾次起跑的時機不一樣'],
  ['跑到後段時，我的速度降了下來', '跑到後段，我的速度就慢了下來'],
  ['我回看影片，觀察起跑後前幾步的動作', '我回看影片，把注意力放在起跑後的前幾步'],
  ['我幾次助跑踏到的位置不一樣', '幾次助跑下來，我踩到的步點有落差'],
  ['我把插竿和起跳連起來時，兩個動作的時機沒有接上', '插竿接起跳時，我的動作沒接在同一個節奏上'],
  ['滑步結束後，我接推擲動作的時機不穩', '滑步一結束，我接出手的時機就不穩'],
  ['完成推擲後，我有時會踩出圈外', '球推出去了，我有時卻踩出了圈'],
  ['活動開始時，有參與者不清楚接下來要做什麼', '活動剛開始，有些參與者還不知道下一步要做什麼'],
  ['排練時，有幾個段落的接續還不順', '排練到段落交接時，有幾處還接不順'],
  ['我發出的通知沒有傳到所有需要知道的人', '通知發出後，還是有些人沒收到'],
  ['原先選的主題範圍太廣，初稿的重點不夠清楚', '初稿一寫下來，才看出主題太廣，重點不夠清楚'],
  ['我發現有些錯題是忽略了題目要求', '回頭看錯題，我發現自己漏看了題目要求'],
]);

const shorterPhrases = new Map([
  ['下次我會對照同一段距離的秒數，看看差異出在哪裡', '下次我會比對同一段距離的秒數'],
  ['我回看影片，把注意力放在起跑後的前幾步', '我回看起跑後前幾步的影片'],
  ['我分開練習插竿與起跳，再把兩個動作接起來', '我先分開練插竿和起跳，再連起來練'],
  ['下次我會先使用同一個助跑起點，再比對幾次踩到的步點', '下次我會固定助跑起點，比對幾次步點'],
  ['下次我會請同學從側面錄下插竿到起跳的片段，方便課後回看', '下次我會請同學側拍插竿到起跳的片段'],
  ['我想從影片找出落點差異較大的兩次，比對它們的出手動作', '我想回看落點差異較大的兩次，比對出手'],
  ['下次記錄距離時，我也會註明推擲後的腳步情形', '下次記距離時，我也會寫下推擲後的腳步'],
  ['我會把跑道、距離或器材等條件一起記下，方便核對前後差異', '我會記下跑道、距離或器材，方便前後比較'],
  ['下次我會先走一次參與者的路線，找出容易弄錯或塞住的地方', '下次我會先走一遍動線，找出容易混淆或壅塞的地方'],
]);

function clean(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/gu, ' ') : '';
}

function keyOf(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s。！？!?，、]/gu, '');
}

function storyParts(sections) {
  const parts = new Map();
  for (const id of ['overview', 'role', ...orders[0]]) {
    for (const section of sections.filter(item => item?.id === id)) {
      for (const sentence of clean(section.text).split(/[。！？!?]+/u)) {
        const text = sentence.trim().replace(/[，、：；,:;]+$/u, '');
        if (!/[\p{Letter}\p{Number}]/u.test(text)) continue;

        const stage = id === 'action' && /^(?:我(?:擔任|負責)|我的練習重點是)/u.test(text) && !parts.has('role') ? 'role' : id;
        if (!parts.has(stage)) parts.set(stage, { id: stage, text });
      }
    }
  }
  return parts;
}

function noteParts(notes) {
  const found = new Set();
  return notePriority.flatMap(id => {
    const text = clean(notes?.[id]);
    const key = keyOf(text);
    if (!/[\p{Letter}\p{Number}]/u.test(text) || found.has(key) || countStoryCharacters(text) > NOTE_LIMIT) return [];

    found.add(key);
    return [{ id, text, note: true }];
  });
}

function shorten(text) {
  return shorterPhrases.get(text) ?? text
    .replace(/，(?:方便(?:課後|下次)?(?:回看|查閱|核對|回頭比較)|用來比較自己做法的變化|看看變化出現在哪裡)$/u, '')
    .replace(/^我(?:已)?(完成|保留|留存|留下|整理|收集|比較|展示|分享)了/u, '我$1')
    .replace(/^下次我會先/u, '下次我會');
}

function scene(subject, context, variant) {
  if (!subject && !context) return '';
  const setting = context === '日常訓練' && subject ? '訓練' : context;
  const space = /^\d/u.test(subject) ? ' ' : '';
  if (setting) {
    const location = subject.includes(setting) ? subject : `${subject}${setting}`;
    return variant % 2 ? `${location}時，` : `在${space}${location}中，`;
  }
  if (subject.endsWith('公尺')) return variant % 2 ? `跑${space}${subject}的過程中，` : `跑${space}${subject}時，`;
  return variant % 2 ? `${subject}項目中，` : `在${space}${subject}項目中，`;
}

const practiceAction = /練習|訓練|來練|拆開練|排練|對練/u;
const practiceScene = /(?:練習|訓練|排練|對練)(?:時|中|前|後)/u;
const formalContext = /比賽|競賽|測驗/u;
const mergeableOutcome = /^我(?=完成|保留|留存|留下|整理|收集|展示|展出|分享|記下|把)/u;
const roleType = /^我擔任(?=校隊選手|個人參賽選手|訓練搭檔|訓練紀錄員)/u;

function outcomeConflicts(copy, note) {
  if (!copy || !note) return false;
  return (/^我完成/u.test(copy) && /(?:沒有|没|沒|尚未|還沒|未能)完成/u.test(note))
    || (/成功過竿/u.test(copy) && /(?:沒有|没|沒|無法|未能)過竿|(?:零|(?<!\d)0)\s*次過竿/u.test(note));
}

function nounDetail(text) {
  return countStoryCharacters(text) <= 18 && !/^[+-]?[\d０-９]|[，、。！？!?；;：:（）]|我|還沒|沒有|未能|不曾/u.test(text)
    && /(?:標記|路線|起點|終點|位置|場地|影片|表格|跑道|背號|號碼布|公尺|秒|公斤|高度)$/u.test(text);
}

function phrase({ id, text, note }, variant, compact, unframed) {
  if (note) return text;
  let line = variant % 2 ? text : narrativePhrases.get(text) ?? text;
  if (id === 'role' && variant % 2 === 0) line = line.replace(roleType, '我是');
  if (future.has(id) && variant % 2) {
    line = line.replace(/^下次/u, '下一次').replace(/^我希望/u, '我期望');
  }
  if (future.has(id) && variant % 3 === 2) {
    line = line.replace(/^下次我會/u, '下一次，我會').replace(/^我打算/u, '我計畫');
  }
  if (unframed && variant % 2 && line === text && !narrativePhrases.has(text) && !roleType.test(text)) {
    line = future.has(id) ? `接下來，${line.replace(/^接下來[，,]?/u, '')}` : `這次，${line.replace(/^這次[，,]?/u, '')}`;
  }
  return compact ? shorten(line) : line;
}

function terminated(text) {
  return /[。！？.!?…][」』”’]*$/u.test(text) ? text : `${text}。`;
}

function render(parts, subject, context, variant, compact = false) {
  const anchor = parts.find(({ id, note, text }) => past.has(id) && !note && !formalContext.test(text)
    && !practiceScene.test(text) && (!formalContext.test(context) || !practiceAction.test(text)));
  const firstAction = parts.find(({ id, note }) => id === 'action' && !note);
  const focal = anchor ?? firstAction;
  const sentences = [];
  for (const part of parts) {
    const { id, note } = part;
    let prefix = '';
    if (part === focal) {
      const alreadySet = formalContext.test(part.text) || practiceScene.test(part.text);
      const trainingInstead = formalContext.test(context) && practiceAction.test(part.text);
      if (!alreadySet && (!trainingInstead || id === 'action')) {
        const setting = trainingInstead ? '訓練' : context;
        if (setting || !keyOf(part.text).includes(keyOf(subject))) prefix = scene(subject, setting, variant);
      }
    }
    if (!note && id === 'action' && anchor && part !== focal && formalContext.test(context)
      && practiceAction.test(part.text) && !practiceScene.test(part.text)) {
      prefix = '訓練時，';
    }
    const text = prefix + phrase(part, variant, compact, parts.length === 1 && !prefix);

    const previous = sentences.at(-1);
    if (note && previous?.id === id && !previous.note && nounDetail(text)) {
      previous.text += `（${text}）`;
    } else if (!note && !previous?.note && variant % 2 === 0 && id === 'outcome' && previous?.id === 'action' && mergeableOutcome.test(text)
      && /^我/u.test(previous.text) && !/[，、]/u.test(previous.text) && !/[，、]/u.test(text)
      && countStoryCharacters(previous.text + text) < 42) {
      previous.text += `，也${text.replace(mergeableOutcome, '')}`;
    } else {
      sentences.push({ id, text, note });
    }
  }
  return sentences.map(({ text }) => terminated(text)).join('');
}

export function composeStory({ sections = [], sportLabel, eventLabel, contextLabel, variant = 0, notes = {} } = {}) {
  const subject = clean(eventLabel) || clean(sportLabel);
  const context = clean(contextLabel);
  const index = Number.isSafeInteger(variant) ? ((variant % STORY_VARIANT_COUNT) + STORY_VARIANT_COUNT) % STORY_VARIANT_COUNT : 0;
  const order = [...setup, ...orders[index]];
  const parts = storyParts(sections);
  const authorNotes = noteParts(notes);
  const found = new Set(authorNotes.map(({ text }) => keyOf(text)));
  const outcomeNote = authorNotes.find(({ id }) => id === 'outcome');
  const available = copyPriority.flatMap(id => {
    const part = parts.get(id);
    if (!part || (id === 'outcome' && outcomeConflicts(part.text, outcomeNote?.text)) || found.has(keyOf(part.text))) return [];

    found.add(keyOf(part.text));
    return [part];
  });
  const ordered = items => [...items].sort((first, second) => order.indexOf(first.id) - order.indexOf(second.id)
    || Number(Boolean(first.note)) - Number(Boolean(second.note)));
  // 學習歷程系統的簡述上限 100 字，標點和空白都算。
  const fits = text => Array.from(text).length <= STORY_LIMIT;
  const full = [...available, ...authorNotes];
  const attempts = [
    [full, subject, context, false],
    [full, subject, context, true],
    [full.filter(part => part.id !== 'role' || part.note), subject, context, true],
    [full.filter(part => part.id !== 'role' || part.note), '', '', true],
  ];
  for (const [items, label, setting, compact] of attempts) {
    const text = render(ordered(items), label, setting, index, compact);
    if (fits(text)) return text;
  }

  const selected = [];
  for (const part of [...authorNotes, ...available]) {
    const draft = render(ordered([...selected, part]), '', '', index, true);
    if (fits(draft)) selected.push(part);
  }
  const framed = render(ordered(selected), subject, context, index, true);
  return fits(framed) ? framed : render(ordered(selected), '', '', index, true);
}
