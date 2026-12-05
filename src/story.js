export const STORY_LIMIT = 100;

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
  ['下次我會先使用同一個助跑起點，再比對幾次踩到的步點', '下次我會固定助跑起點，比對每次步點'],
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
  return text.toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu, '');
}

function storyParts(sections) {
  const found = new Set();
  const parts = {};
  for (const id of ['overview', 'challenge', 'action', 'outcome', 'reflection']) {
    const section = sections.find(item => item?.id === id);
    const sentences = clean(section?.text).split(/[。！？!?]+/u);
    parts[id] = sentences.flatMap(sentence => {
      const raw = sentence.trim().replace(/[，、：；,:;]+$/u, '');
      const key = keyOf(raw);
      if (!key || found.has(key)) return [];

      found.add(key);
      const text = narrativePhrases.get(raw) ?? raw;
      return [{ id, text }];
    });
  }

  if (parts.action.length > 1 && /^(?:我(?:擔任|負責)|我的練習重點是)/u.test(parts.action[0].text)) {
    parts.role = { ...parts.action.shift(), id: 'role' };
  }
  return parts;
}

function shorten(text) {
  return shorterPhrases.get(text) ?? text
    .replace(/，(?:方便(?:課後|下次)?(?:回看|查閱|核對|回頭比較)|用來比較自己做法的變化|看看變化出現在哪裡)$/u, '')
    .replace(/^我(?:已)?(完成|保留|留存|留下|整理|收集|比較|展示|分享)了/u, '我$1')
    .replace(/^下次我會先/u, '下次我會');
}

function scene(subject, context) {
  if (!subject && !context) return '';
  const setting = context === '日常訓練' && subject ? '訓練' : context;
  const space = /^\d/u.test(subject) ? ' ' : '';
  if (setting) return `在${space}${subject.includes(setting) ? subject : `${subject}${setting}`}中，`;
  if (subject.endsWith('公尺')) return `跑${space}${subject}時，`;
  return `在${space}${subject}項目中，`;
}

const practiceAction = /練習|訓練|來練|拆開練|排練|對練/u;
const practiceScene = /(?:練習|訓練|排練|對練)(?:時|中|前|後)/u;
const formalContext = /比賽|競賽|測驗/u;
const firstPersonAction = /^我(?!(?:的|們|自己))/u;

function render(parts, subject, context, compact = false) {
  const anchor = parts.find(({ id }) => id === 'challenge' || id === 'action' || id === 'outcome');
  const sentences = [];
  for (const part of parts) {
    const { id } = part;
    let text = compact ? shorten(part.text) : part.text;
    if (id === 'role') text = text.replace(/^我擔任(?=校隊選手|個人參賽選手|訓練搭檔|訓練紀錄員)/u, '我是');

    if (part === anchor) {
      const alreadySet = formalContext.test(text) || practiceScene.test(text);
      const trainingInstead = formalContext.test(context) && practiceAction.test(text);
      if (!alreadySet && (!trainingInstead || id === 'action')) {
        const setting = trainingInstead ? '訓練' : context;
        if (setting || !keyOf(text).includes(keyOf(subject))) text = `${scene(subject, setting)}${text}`;
      }
    }
    if (id === 'action' && anchor?.id === 'challenge' && formalContext.test(context)
      && practiceAction.test(text) && !practiceScene.test(text)) {
      text = `訓練時，${text}`;
    }

    const previous = sentences.at(-1);
    if (id === 'outcome' && previous?.id === 'action' && firstPersonAction.test(text)
      && /^我/u.test(previous.text) && !/[，、]/u.test(previous.text) && !/[，、]/u.test(text)
      && countStoryCharacters(previous.text + text) < 42) {
      previous.text += `，也${text.replace(firstPersonAction, '')}`;
    } else {
      sentences.push({ id, text });
    }
  }
  return sentences.map(({ text }) => `${text.replace(/[.。]+$/u, '')}。`).join('');
}

export function composeStory({ sections = [], sportLabel, eventLabel, contextLabel } = {}) {
  const subject = clean(eventLabel) || clean(sportLabel);
  const context = clean(contextLabel);
  const parts = storyParts(sections);
  const main = [parts.overview[0], parts.challenge[0], parts.action[0], parts.outcome[0], parts.reflection[0]].filter(Boolean);
  const withRole = parts.role ? [parts.role, ...main] : main;
  const attempts = [
    [withRole, subject, context, false],
    [withRole, subject, context, true],
    [main, subject, context, true],
    [main, '', '', true],
  ];
  for (const attempt of attempts) {
    const text = render(...attempt);
    if (countStoryCharacters(text) <= STORY_LIMIT) return text;
  }

  let remaining = main;
  for (const id of ['overview', 'reflection', 'outcome', 'challenge', 'action']) {
    remaining = remaining.filter(part => part.id !== id);
    const text = render(remaining, '', '', true);
    if (countStoryCharacters(text) <= STORY_LIMIT) return text;
  }
  return '';
}
