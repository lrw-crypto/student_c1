// 高中（普通科）與高職（技術型高中）兩個版本。
// 兩邊用同一套寫作引導，但多元表現的類別代碼、升學管道、提示和參考資料不同：
//   高中：大學「個人申請」審查資料代碼 F～N
//   高職：四技二專「甄選入學」學習歷程備審資料代碼 C-1～C-8（多元表現綜整心得為 D-1）
// 類別的內部 id 兩邊共用（independent、club…），草稿與寫作內容才能沿用。

export const CATEGORY_ORDER = [
  'independent', 'club', 'leadership', 'service', 'competition', 'project', 'certificate', 'distinction', 'summary',
];

const SHARED_PRINCIPLES = [
  {
    title: '真實',
    text: '只寫自己真的做過的事。名稱、日期、成績照證明上寫；沒得獎也能寫真實的參與。不要套用網路或 AI 的模板句。',
  },
  {
    title: '具體',
    text: '寫看得到的行動和數字。「我很努力」「學到很多」誰都能寫；「每天放學計時練一題，從超時 15 分鐘到提早 10 分鐘完成」只有你寫得出來。',
  },
  {
    title: '有佐證',
    text: '每一件都要有證據：照片、紀錄表、成績、草圖、證書，圖片下面寫一句說明。不要放 QR Code 或網址，審查老師不一定會點。',
  },
  {
    title: '百字簡述抓三件事',
    text: '做了什麼、解決什麼問題（或得到什麼肯定）、學到什麼。小幫手會先幫你排好，你再改成自己的話。',
  },
];

const SHARED_RESOURCES = [
  { label: '104 學習歷程：學長姐範例', href: 'https://student.104.com.tw/epf/seniorhigh_list/', note: '看別人怎麼寫，學結構，不要照抄' },
  { label: '金質歷程獎（慧治教育協會）', href: 'https://twpea.org/gapc_6/', note: '全國高中職學習歷程競賽，有得獎作品展' },
  { label: '唐俊華教授：課程成果與多元表現的 7 個撰寫原則', href: 'https://collego.edu.tw/Media/Article/1120', note: '中山大學財管系，刊在 ColleGo!' },
  { label: '唐俊華教授的學習歷程社團', href: 'https://www.facebook.com/groups/chtang/', note: 'Facebook 社團，常分享審查實例' },
];

export const TRACKS = {
  senior: {
    id: 'senior',
    name: '高中',
    full: '高中（普通科）',
    kicker: '高中・普通科',
    storage: 'student-c1-high-school-portfolio',
    classExample: '例如：高二體育班',
    // 高中體育班有運動項目可點；高職版不顯示運動項目。
    sports: true,
    summaryTip: 'N 多元表現綜整心得：申請大學時以 800 字、3 張圖為限，用來串起高中三年的多元表現。這裡可以先把一段經歷整理好，當作綜整心得的素材。',
    who: '普通科、綜高學術學程，例如體育班普通科',
    destination: '升大學「個人申請」',
    codeRange: 'F～N',
    samples: ['F 自主學習計畫', 'J 競賽表現', 'M 特殊優良表現證明'],
    heroTitle: '把訓練、比賽、得獎和活動寫成多元表現',
    heroLead: '先選這份成果是哪一種，再點選項、看範例、補一句話，系統幫你排成 A4 成果和 100 字簡述。',
    categories: {
      independent: { code: 'F', label: '高中自主學習計畫與成果', short: '自主學習', desc: '自己規劃的學習主題與成果' },
      club: { code: 'G', label: '社團活動經驗', short: '社團活動', desc: '社團練習、活動籌備與成果' },
      leadership: { code: 'H', label: '擔任幹部經驗', short: '幹部經驗', desc: '班級、社團或活動的職務' },
      service: { code: 'I', label: '服務學習經驗', short: '服務學習', desc: '志工服務、社區服務' },
      competition: { code: 'J', label: '競賽表現', short: '競賽表現', desc: '校內外比賽的準備與表現' },
      project: { code: 'K', label: '非修課紀錄之成果作品', short: '成果作品', desc: '課外作品、小論文、專題' },
      certificate: { code: 'L', label: '檢定證照', short: '檢定證照', desc: '檢定的準備與證照' },
      distinction: { code: 'M', label: '特殊優良表現證明', short: '特殊優良表現', desc: '獎學金、表揚、優良事蹟' },
      summary: { code: 'N', label: '多元表現綜整心得', short: '綜整心得', desc: '整理多件表現的心得' },
    },
    typeHint: '不知道選哪一類？自己規劃的學習→F、社團→G、當幹部→H、當志工→I、比賽→J、作品→K、考證照→L、獎學金或表揚→M。',
    codeNote: '要報科大（四技申請入學）時，同一件成果的代碼會換成 C-1～C-8：F→C-1、G→C-2、H→C-3、I→C-4、J→C-5、K→C-6、L→C-7、M→C-8，綜整心得 N→D-1。',
    routeTip: '',
    focus: {
      title: '大學教授想看什麼',
      text: '不用追求「與眾不同」，而是把你提升了哪些能力、從經驗發現自己有哪些特質寫具體，再說明這些能力和特質為什麼適合你想讀的學系。',
    },
    limits: '升大學個人申請時，課程學習成果最多採計 3 件、多元表現最多 10 件；各校系可能採計更少，以簡章和準備指引為準。先查目標學系看重什麼，再挑最相關的幾件。',
    guides: [
      { label: 'ColleGo! 大學選才與高中育才輔助系統', href: 'https://collego.edu.tw/', note: '查學系介紹與學習準備建議' },
      { label: '大學個人申請：各校審查資料準備指引', href: 'https://blog.104.com.tw/university-review-profile/', note: '104 學習歷程整理的各校連結' },
    ],
  },
  vocational: {
    id: 'vocational',
    name: '高職',
    full: '高職（技術型高中）',
    kicker: '高職・技術型高中',
    storage: 'student-c1-vocational-portfolio',
    classExample: '例如：高二汽車科',
    sports: false,
    summaryTip: 'D-1 多元表現綜整心得：升學時自行上傳 1 個 PDF（4MB 以內），用來串起 C-1～C-8 的多元表現；字數和頁數依各校系規定。這裡可以先把一段經歷整理好，當作綜整心得的素材。',
    who: '機械、電機電子、商業管理、設計、餐旅等專業群科，或綜高專門學程',
    destination: '升科大「四技二專甄選入學」',
    codeRange: 'C-1～C-8',
    samples: ['C-1 選手培訓', 'C-5 技藝競賽', 'C-7 丙級證照'],
    heroTitle: '把實作、證照、競賽和活動寫成多元表現',
    heroLead: '先選這份成果是哪一種，再點選項、看範例、補一句話，系統幫你排成 A4 成果和 100 字簡述。',
    categories: {
      independent: { code: 'C-1', label: '彈性學習時間學習成果', short: '彈性學習', titleSubject: '彈性學習', desc: '自主學習、選手培訓、學校特色活動' },
      club: { code: 'C-2', label: '社團活動經驗', short: '社團活動', desc: '社團參與、活動籌備或成果' },
      leadership: { code: 'C-3', label: '擔任幹部經驗', short: '幹部經驗', desc: '班級、社團幹部或自治會職務' },
      service: { code: 'C-4', label: '服務學習經驗', short: '服務學習', desc: '校內外志工、社區或營隊服務' },
      competition: { code: 'C-5', label: '競賽表現', short: '競賽表現', desc: '技藝競賽、科展、語文或體育比賽' },
      project: { code: 'C-6', label: '非修課紀錄之成果作品', short: '成果作品', desc: '課外創作、小論文、專題、職場學習' },
      certificate: { code: 'C-7', label: '檢定證照', short: '檢定證照', desc: '丙級、乙級技術士證、語言檢定' },
      distinction: { code: 'C-8', label: '特殊優良表現證明', short: '特殊優良表現', desc: '其他具代表性的優良事蹟或證明' },
      summary: { code: 'D-1', label: '多元表現綜整心得', short: '綜整心得', desc: '升學時自行上傳，整理多件表現' },
    },
    typeHint: '不知道選哪一類？選手培訓、自主學習、學校特色活動→C-1、社團→C-2、當幹部→C-3、當志工→C-4、技藝競賽或比賽→C-5、專題、小論文、職場學習→C-6、丙級或乙級證照→C-7、獎學金或表揚→C-8。',
    codeNote: '「B-1 專題實作及實習科目學習成果」是甄選入學必採的課程學習成果，要另外準備，不在多元表現裡。',
    routeTip: '技專教授最想看「實作過程」：操作時卡在哪裡、怎麼除錯和修正。考證照、參加比賽也建議選「我做了一件事」，寫出準備的過程，不要只放一張證書照片。',
    focus: {
      title: '科大教授想看什麼',
      text: '高職生有很多實作、實習和檢定經驗。教授想看的不是證照張數，而是你在操作中遇到什麼困難、怎麼除錯修正、學到什麼。有些科大的審查尺規也寫明，不以證照張數或參賽次數評分。',
    },
    limits: '四技二專甄選入學時，多元表現最多採計 10 件、其他課程學習成果最多 3 件；實際件數依各校系規定。先查目標科系的準備指引，看它重視實作力、團隊合作還是跨領域能力，再挑最相關的幾件。',
    guides: [
      { label: '技專校院：學習準備建議方向', href: 'https://www.techadmi.edu.tw/page.php?pid=162', note: '技專校院招生策略委員會' },
      { label: '技專校院：各校備審資料準備指引', href: 'https://go-tech.tw/guide/', note: '查目標科系看重哪些能力' },
      { label: '四技二專甄選入學', href: 'https://www.jctv.ntut.edu.tw/enter42/apply/', note: '簡章、日程與上傳規定' },
    ],
  },
};

export const TRACK_IDS = Object.keys(TRACKS);
export const PRINCIPLES = SHARED_PRINCIPLES;
export const RESOURCES = SHARED_RESOURCES;

let current = TRACKS.senior;

export function setTrack(id) {
  current = TRACKS[id] ?? TRACKS.senior;
  return current;
}

export function activeTrack() {
  return current;
}

export function trackCategory(id, track = current) {
  const category = track.categories[id];
  return category ? { id, ...category } : null;
}

export function trackCategories(track = current) {
  return CATEGORY_ORDER.map(id => trackCategory(id, track));
}

// 範例標題用：例如「短跑｜C-5 競賽表現」。
export function categoryTag(id, track = current) {
  const category = trackCategory(id, track);
  return category ? `${category.code} ${category.short}` : '';
}
