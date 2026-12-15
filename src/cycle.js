// 學習循環：過程 → 遇到問題 → 如何解決 → 反思 → 下次改進
// 每一步都是「點選一個選項 + 看範例 + 自己寫一句話」。

export const NOTE_MIN = 6;

export const STEPS = [
  { id: 'basics', title: '選項目', caption: '類別與場合' },
  { id: 'focus', title: '學習過程', caption: '我做了什麼', core: true },
  { id: 'challengeChoice', title: '遇到問題', caption: '卡在哪裡', core: true },
  { id: 'solveChoice', title: '如何解決', caption: '怎麼處理', core: true },
  { id: 'outcomeChoice', title: '成果證據', caption: '結果與照片' },
  { id: 'reflectionChoice', title: '心得反思', caption: '我發現什麼', core: true },
  { id: 'improvementChoice', title: '下次改進', caption: '怎麼更好', core: true },
  { id: 'final', title: '完成下載', caption: '簡述與檢查' },
];

export const STAGE_KEYS = ['focus', 'challengeChoice', 'solveChoice', 'outcomeChoice', 'reflectionChoice', 'improvementChoice'];

export const STAGES = {
  focus: {
    title: '學習過程：我做了什麼？',
    lead: '點一個你真的有做的做法，再用一句話寫出細節，例如次數、地點或工具。',
    chipLabel: '我的做法（點一個）',
    noteLabel: '用一句話寫出你怎麼做',
    promptKey: 'action',
  },
  challengeChoice: {
    title: '遇到問題：我卡在哪裡？',
    lead: '每個人都會卡關。點一個最主要的困難，再用一句話寫出當時的情況。寫出困難不會扣分。',
    chipLabel: '我遇到的困難（點一個）',
    noteLabel: '用一句話寫出當時的情況',
    promptKey: 'challenge',
  },
  solveChoice: {
    title: '如何解決：我怎麼處理？',
    lead: '點你用的解決方式，用一句話寫出你實際做了什麼，再誠實點選解決了多少。',
    chipLabel: '我的解決方式（點一個）',
    noteLabel: '用一句話寫出你實際做了什麼',
    promptKey: 'solve',
  },
  outcomeChoice: {
    title: '成果與證據：我做出了什麼？',
    lead: '點一個成果，用一句話寫出看得到的結果（最好有數字），再放上照片或證明。',
    chipLabel: '我的成果（點一個）',
    noteLabel: '用一句話寫出結果，有數字就寫數字',
    promptKey: 'outcome',
  },
  reflectionChoice: {
    title: '心得反思：我發現了什麼？',
    lead: '不要只寫「很好玩、學到很多」。點一個你最有感的發現，再用一句話寫出為什麼。',
    chipLabel: '我的發現（點一個）',
    noteLabel: '用一句話寫出你為什麼這樣覺得',
    promptKey: 'reflection',
  },
  improvementChoice: {
    title: '下次改進：我會怎麼做得更好？',
    lead: '針對剛剛的問題和發現，點一個下次的改法，再用一句話寫出具體怎麼做、怎麼確認有變好。',
    chipLabel: '下次的改進做法（點一個）',
    noteLabel: '用一句話寫出下次具體怎麼做',
    promptKey: 'improvement',
  },
};

export const SOLVE_OPTIONS = {
  '請教老師或教練': '我請教老師或教練，找出要調整的地方。',
  '和隊友或同學討論': '我和隊友或同學討論，一起想解決的方法。',
  '回看影片或紀錄找原因': '我回看影片和紀錄，找出問題出在哪裡。',
  '拆成小步驟練習': '我把動作或任務拆成小步驟，一步一步練。',
  '換一個方法試試看': '我換了另一種做法，再試一次。',
  '固定條件再試一次': '我把條件固定下來，再做一次比較。',
  '重新安排時間或分工': '我重新安排時間和分工。',
  '查資料或看示範': '我查資料、看示範，學正確的做法。',
  '請教學長姐或師傅': '我請教有經驗的學長姐或師傅，學他們的做法。',
  '做檢核表逐項確認': '我把要注意的地方做成檢核表，一項一項確認。',
  '先小規模試做': '我先用小規模試做一次，確認可行再正式進行。',
  '準備備案': '我事先準備備案，狀況發生時馬上換用。',
};

export const STATUS_OPTIONS = {
  '問題解決了': '後來，這個問題解決了。',
  '改善了一些': '後來問題改善了一些，但還需要再練習。',
  '還沒解決，但找到方向': '問題還沒完全解決，但我找到了下次可以試的方向。',
};

// 每個類別或運動項目的「範例句」。原本 prompts 已有「例如」的就直接用；沒有的在這裡補上。
const EXAMPLES = {
  solve: {
    project: '同學看不懂地圖的方向，我加上指北針和校門圖示，再請他試看一次。',
    certificate: '我常漏聽日期，就先在題目上圈出要聽的資訊，再開始作答。',
    competition: '演說總是超時，我刪掉一個重複的例子，再計時練習兩次。',
    service: '兩班同時到場，我用立牌分出兩條報到隊伍。',
    independent: '日期排序不對，我先統一欄位格式，再重新排序。',
    club: '換場來不及，我和社員把換場動作分段練了三次。',
    leadership: '遙控器常找不到，我在借用單加上預計歸還時間。',
    distinction: '觀眾分不清舊地名，我在照片旁加上現在的地圖。',
    summary: '原本只記每段時間，後來我加記讓自己停頓的句子。',
    'pole-vault': '我在跑道貼膠帶標出步點，請同學側拍核對起跳位置。',
    'shot-put': '我先回到原地推擲，確定出手位置後再加上滑步。',
    sprint: '教練請我起跑後前 5 步專心往後推地，我用這個口令練了兩週。',
    'general-track': '我和接力搭檔在接力區貼標記，練習同一個起跑時機。',
    other: '我請隊友固定位置傳球，先練回位，再練連續動作。',
    default: '我請老師看我的做法，照著建議改了一個步驟，再試一次。',
  },
  outcome: {
    certificate: '通過全民英檢初級，我的聽力從模擬考 80 分進步到 112 分。',
    distinction: '獲頒校慶運動會「優秀志工」證明。',
    'pole-vault': '八步助跑試跳 2.60 公尺，5 次中有 3 次過竿。',
    'shot-put': '原地推擲 5 次，有效 4 次，最遠 9.8 公尺。',
    sprint: '100 公尺前 30 公尺從 4.9 秒進步到 4.7 秒（手按碼表）。',
    'general-track': '4×100 接力練習，交棒失誤從 3 次減少到 1 次。',
    other: '羽球多球練習，打到後場的球從 10 球中 4 球增加到 7 球。',
  },
  reflection: {
    'pole-vault': '我原本只看有沒有過竿，回看影片才發現步點每次都差半步。',
    'shot-put': '我發現推最遠的那一次其實踩出圈，是無效試擲。',
    sprint: '我以為自己起跑很快，看影片才發現第三步就慢下來。',
    'general-track': '跑道濕的那天秒數比較慢，我才知道要把條件一起記下來。',
    other: '單獨練都做得到，一到對練就太急，動作就跑掉。',
    independent: '一次學太多會亂掉，一週只練一個功能反而學得比較快。',
    club: '大家都會自己的部分，問題常出在段落銜接的地方。',
    leadership: '通知發出去不代表大家都看到，要請大家回覆。',
    service: '第一次來的人不知道流程，指引要放在看得到的地方。',
    competition: '練很多次不一定有用，要先找出最常錯的地方。',
    project: '同學的第一個疑問，常常就是我沒寫清楚的地方。',
    certificate: '很多錯題不是不會，而是沒看清楚題目問什麼。',
    distinction: '我覺得簡單的內容，別人不一定聽得懂。',
    summary: '在社團學到的分段練習法，也能用在準備演說。',
    default: '事前多想一步，現場就比較不會手忙腳亂。',
  },
  improvement: {
    'pole-vault': '下次固定 8 步助跑起點，每跳完立刻記下步點和是否過竿。',
    'shot-put': '下次用同一顆球推 10 次，記下每次落點和有沒有踩出圈。',
    sprint: '下次請同一位同學用同一支碼表計時，連續記錄四週。',
    'general-track': '下次每次練習都記下跑道狀況，比較三次的紀錄。',
    other: '下次先練回位 20 次，再請隊友錄影比較前後動作。',
    independent: '下次每週只定一個小目標，週末用一件小作品檢查。',
    club: '下次排練先挑出接不上的兩段，錄影後分段練習。',
    leadership: '下次發重要通知後，請每位同學在群組回覆「收到」。',
    service: '下次活動前一天先走一次動線，在轉角貼上指引。',
    competition: '下次每次計時演練都預留 3 分鐘做最後檢查。',
    project: '下次草稿完成就先請兩位同學試看，記下他們的問題。',
    certificate: '下次先圈出題目要求再作答，每週重做一次錯題。',
    distinction: '下次先請不熟這項專長的同學聽我說明一次。',
    summary: '下次把每段經歷的做法和結果都記在同一本筆記。',
    default: '下次先訂一個小目標，做完再請人看看哪裡可以更好。',
  },
};

function splitPrompt(prompt = '') {
  const text = String(prompt);
  const match = text.match(/^(.*?)例如[，,：:]\s*(.+)$/u);
  return match ? { help: match[1].trim(), example: match[2].trim() } : { help: text.trim(), example: '' };
}

// 回傳某一步的提示與範例句。profileId 是運動項目或多元表現類別的 id。
export function stageExample(stage, profile, guidance) {
  const { promptKey } = STAGES[stage];
  const id = profile?.id ?? 'default';
  const fromTable = EXAMPLES[promptKey]?.[id] ?? '';
  if (promptKey === 'solve') return { help: '', example: fromTable || EXAMPLES.solve.default };
  if (promptKey === 'reflection' || promptKey === 'improvement') {
    const own = splitPrompt(profile?.prompts?.[promptKey]);
    return {
      help: guidance?.prompts?.[promptKey] ?? '',
      example: fromTable || own.example || EXAMPLES[promptKey].default,
    };
  }
  const parts = splitPrompt(profile?.prompts?.[promptKey]);
  return { help: parts.help, example: parts.example || fromTable };
}

export const UPLOAD_SPECS = [
  ['證明文件', 'PDF、JPG、PNG，每件 4MB 以內'],
  ['影音檔案', 'MP3、MP4，每件 10MB 以內'],
  ['外部連結', '可以放影片或作品網址（選填）'],
  ['簡述', '100 字以內（標點、空白、換行都算）'],
  ['勾選', '每學年最多勾選 10 件送到中央資料庫（依學校公告）'],
];

export const CHECK_ITEMS = [
  ['cycle', '有寫出完整的學習循環：過程、遇到的問題、怎麼解決、反思、下次改進。'],
  ['real', '內容都是我真的做過的事，數字、成績和名次是真的，不是編出來的。'],
  ['proof', '有附上照片、成績單、獎狀或證明，而且看得清楚。'],
  ['privacy', '照片裡其他人的臉和個資已經遮住，或已經問過對方同意。'],
  ['file', '已存成 PDF，檔案在 4MB 以內（影片 MP4 在 10MB 以內）。'],
  ['brief', '100 字簡述已複製，貼到學習歷程系統的「簡述」欄。'],
  ['deadline', '會在學校規定的時間內上傳。'],
];

export const TYPE_HINTS = '不知道選哪一類？比賽→J、考證照→L、當幹部→H、當志工→I、社團→G、自己規劃的學習→F、作品→K、獎學金或表揚→M。';
