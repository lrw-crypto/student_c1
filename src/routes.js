// 三種寫作路線。不是每一份多元表現都有「遇到問題 → 如何解決」：
//   cycle      我做了一件事（練習、比賽、幹部、志工、作品）→ 原本的學習循環
//   honor      我得到一份肯定（獎狀、獎學金、獎助學金、表揚、模範生）
//   experience 我參加了一個活動（講座、研習、營隊、參訪、觀摩）
// 每一步仍是「點一個選項＋看範例＋寫一句話」，和學習循環的操作方式一樣。

export const ROUTES = [
  {
    id: 'cycle',
    label: '我做了一件事',
    detail: '練習、比賽、當幹部、當志工、做作品。過程中有卡關、有調整。',
    proof: '手上的證明多半是：訓練紀錄、成績單、作品、活動照片',
    flow: ['過程', '遇到問題', '如何解決', '反思', '下次改進'],
    recommend: [],
  },
  {
    id: 'honor',
    label: '我得到一份肯定',
    detail: '獎狀、獎學金、獎助學金、品德或善行表揚、模範生、全勤獎。',
    proof: '手上的證明多半是：獎狀、頒獎照片',
    flow: ['這是什麼肯定', '平常做到的事', '我怎麼堅持', '肯定的意義', '接下來的行動'],
    recommend: ['distinction'],
    tip: '得到肯定，不一定有「遇到問題」，不用硬寫一個問題。重點是：你平常做到了什麼、怎麼堅持下來、這份肯定對你有什麼意義。',
    categoryTip: {
      senior: '獎學金、獎助學金、品德表揚、模範生，多半選「M 特殊優良表現證明」；比賽得名選「J 競賽表現」。以學校公告為準。',
      vocational: '獎學金、獎助學金、品德表揚、模範生，多半選「C-8 特殊優良表現證明」；比賽得名選「C-5 競賽表現」。以學校公告為準。',
    },
  },
  {
    id: 'experience',
    label: '我參加了一個活動',
    detail: '講座、研習、營隊、參訪、觀摩比賽。重點是看到、學到什麼。',
    proof: '手上的證明多半是：研習證明、活動照片、筆記',
    flow: ['參加什麼', '我做了什麼', '印象最深', '我的收穫', '學以致用'],
    recommend: [],
    tip: '參加活動，重點是你親眼看到、親手做到、真的學到的事，不用硬寫一個問題。',
    categoryTip: {
      senior: '講座、營隊、參訪要看是誰辦的：社團辦的選 G，自己規劃的學習選 F，志工性質選 I；都不是，就選「自訂類別」，寫上學校系統裡的類別名稱（例如：其他多元表現）。不確定就問導師。',
      vocational: '講座、營隊、參訪要看是誰辦的：學校特色活動或彈性學習時間辦的選 C-1，社團辦的選 C-2，志工性質選 C-4，職場參訪或職場體驗選 C-6。不確定就問導師。',
    },
  },
];

export const ROUTE_HELP = '不知道選哪個？看你手上的證明：獎狀、獎學金 → 「我得到一份肯定」；研習證明、活動照片 → 「我參加了一個活動」；練習紀錄、成績、作品 → 「我做了一件事」。比賽得名、想寫備賽過程，也選「我做了一件事」。';

const ROUTE_FLOWS = {
  honor: {
    completionLabel: '肯定的五個重點（都要完成）',
    checkLine: '有寫出：這是什麼肯定、平常做到的事、我怎麼堅持、這份肯定的意義、接下來的行動。',
    photoHint: '獎狀、獎學金證明、頒獎照片、和師長的合照都可以。2～4 張就好，存成 PDF 才不會超過 4MB。照片裡的其他人要先問過同意，或把臉遮住。',
    captionPrompt: '例如：和導師在頒獎典禮合照',
    titleTip: '可以在下面「修改標題和內文」，把獎項名稱放進標題，例如：勤學獎助學金｜兼顧訓練與課業。',
    evidence: [
      { id: 'award-cert', label: '獎狀' },
      { id: 'scholarship-doc', label: '獎學金證明' },
      { id: 'award-photo', label: '頒獎照片' },
      { id: 'award-group', label: '和師長或頒獎人合照' },
      { id: 'notice', label: '學校公告或新聞' },
    ],
    // 簡述：依優先順序放進 100 字，再依每種寫法的順序排列。
    briefPriority: ['honorWhat', 'honorKeep', 'honorMeaning', 'honorWhy', 'honorNext'],
    briefVariants: [
      { order: ['honorWhat', 'honorWhy', 'honorKeep', 'honorMeaning', 'honorNext'] },
      { order: ['honorWhy', 'honorKeep', 'honorWhat', 'honorMeaning', 'honorNext'] },
      { order: ['honorWhat', 'honorKeep', 'honorWhy', 'honorNext', 'honorMeaning'], copy: ['honorWhy'] },
    ],
    stages: [
      {
        key: 'honorWhat', title: '這是什麼肯定', caption: '獎項與單位', core: true, heading: '獲得的肯定',
        panelTitle: '這是什麼肯定？',
        lead: '點一個最接近的類型，再用一句話寫出獎項全名、頒發單位和時間。照著獎狀上的字寫就對了。',
        chipLabel: '這份肯定是（點一個）',
        noteLabel: '用一句話寫出獎項全名、頒發單位和時間',
        help: '獎狀上寫什麼就照抄，不用自己改名字。獎學金的金額不用寫。',
        example: '高二下學期，我獲得青禾文教基金會頒發的勤學獎助學金。',
        compose: ['note', 'copy'],
        options: {
          '獎學金或獎助學金': '這是一份獎助學金，用來鼓勵認真向學的學生。',
          '品德或善行表揚': '這是一份肯定品德和日常表現的表揚。',
          '學業或進步獎': '這是一份肯定我課業表現或進步的獎項。',
          '運動表現獎': '這是一份肯定我運動表現的獎項。',
          '服務或熱心表揚': '這是一份肯定我服務和熱心付出的表揚。',
          '全勤或守時獎': '這是一份肯定我準時出席、不缺席的獎項。',
          '模範生或代表選拔': '我被選為模範生（或代表），這是對我整體表現的肯定。',
          '其他獎項或表揚': '這是一份對我平日努力的肯定。',
        },
        titles: {
          '獎學金或獎助學金': '獎助學金', '品德或善行表揚': '品德表揚', '學業或進步獎': '學業獎項',
          '運動表現獎': '運動表現獎', '服務或熱心表揚': '服務表揚', '全勤或守時獎': '全勤獎',
          '模範生或代表選拔': '模範生選拔', '其他獎項或表揚': '獲得表揚',
        },
      },
      {
        key: 'honorWhy', title: '平常做到的事', caption: '為什麼是我', core: true, heading: '我平常做到的事',
        panelTitle: '為什麼得到：我平常做到了什麼？',
        lead: '想一想：別人為什麼選你？通常是你「每天、長期」做到的事。點一個最主要的，再用一句話寫出做了多久、做了幾次。',
        chipLabel: '我平常做到的事（點一個）',
        noteLabel: '用一句話寫出你平常具體做了什麼（多久、幾次）',
        help: '寫看得到的行動，不要只寫「我很努力」。',
        example: '從高一到現在，我早上練完田徑就準時進教室，從沒遲到。',
        compose: ['copy', 'note'],
        options: {
          '兼顧訓練和課業': '我平常兼顧訓練和課業，兩邊都沒有放下。',
          '準時到校、認真上課': '我每天準時到校，上課認真聽講。',
          '成績保持或進步': '我努力讓課業成績保持穩定，並持續進步。',
          '主動分擔班上或家裡的事': '我平常會主動分擔班上或家裡的事。',
          '長期參與服務': '我長期參與服務，願意為別人付出時間。',
          '待人有禮、守規矩': '我待人有禮，也遵守團體的規範。',
          '老師推薦我': '老師看見我平常的表現，推薦我申請。',
        },
        titles: {
          '兼顧訓練和課業': '兼顧訓練與課業', '準時到校、認真上課': '準時到校、認真上課',
          '成績保持或進步': '課業的穩定與進步', '主動分擔班上或家裡的事': '主動分擔的日常',
          '長期參與服務': '長期服務的付出', '待人有禮、守規矩': '待人有禮的日常', '老師推薦我': '師長看見的努力',
        },
      },
      {
        key: 'honorKeep', title: '我怎麼堅持', caption: '一路上的努力', core: true, heading: '一路上的堅持',
        panelTitle: '我怎麼堅持下來？',
        lead: '這一步不是寫「問題解決了沒」，而是寫你怎麼一路撐過來。先想想不容易的地方（可以不寫），再點你怎麼堅持。',
        chipLabel: '我怎麼堅持（點一個）',
        noteLabel: '用一句話寫出你怎麼堅持（做了什麼、多久）',
        help: '',
        example: '每天搭 40 分鐘公車上學，我就在車上背英文單字。',
        compose: ['extra', 'copy', 'note'],
        extra: {
          key: 'honorHard',
          label: '一路上不容易的地方（選填）',
          required: false,
          hint: '要不要寫、寫多少，由你決定。只寫你願意讓老師和大學教授看到的內容。不一定要寫出身分名稱（例如低收入戶），寫「家裡經濟比較辛苦」也可以。不想寫就跳過，直接點下面的「我怎麼堅持」。',
          options: {
            '訓練和課業時間很緊': '訓練占去很多時間，能讀書的時間比別人少。',
            '家裡經濟比較辛苦': '家裡的經濟比較辛苦。',
            '要幫忙家裡': '放學後，我要幫忙家裡的事。',
            '上學或訓練路途遠': '我家離學校和訓練場地比較遠，每天通勤要花不少時間。',
            '受傷或身體不舒服': '我曾經受傷或身體不舒服，訓練和上課都受到影響。',
            '課業跟不上': '有些科目我原本跟不上進度。',
          },
        },
        options: {
          '把每天的時間排好': '我把每天的時間排好，訓練、讀書和休息都有安排。',
          '利用零碎時間讀書': '我利用通勤和下課的零碎時間讀書。',
          '遇到困難就開口求助': '遇到困難時，我會開口向老師或家人求助。',
          '給自己訂小目標': '我給自己訂小目標，一次完成一件事。',
          '想著自己的目標': '累的時候，我會想著自己想達成的目標。',
          '和同學隊友互相打氣': '我和同學、隊友互相提醒，也互相打氣。',
        },
        titles: {
          '把每天的時間排好': '把時間排好的堅持', '利用零碎時間讀書': '零碎時間的累積',
          '遇到困難就開口求助': '開口求助的勇氣', '給自己訂小目標': '一步一步的小目標',
          '想著自己的目標': '朝目標前進的堅持', '和同學隊友互相打氣': '和隊友一起堅持',
        },
      },
      {
        key: 'honorProof', title: '成果證明', caption: '獎狀與照片', heading: '成果與證明', photos: true,
        panelTitle: '成果證明：我有什麼可以證明？',
        lead: '點一個你有的證明，用一句話寫出證明上的名稱、日期和頒發單位，再放上獎狀或照片。',
        chipLabel: '我的證明（點一個）',
        noteLabel: '用一句話寫出證明上的名稱、日期和頒發單位',
        help: '',
        example: '獎狀由青禾文教基金會頒發，日期是 115 年 5 月。',
        compose: ['copy', 'note'],
        options: {
          '獎狀或證書': '我保留了獎狀，可以核對獎項名稱和日期。',
          '獎學金證明': '我保留了獎學金的核發證明。',
          '頒獎照片': '我留下了頒獎當天的照片。',
          '學校公告或新聞': '學校公告或新聞刊出了這次的表揚。',
          '師長的推薦或評語': '我保留了師長的推薦或評語。',
        },
      },
      {
        key: 'honorMeaning', title: '肯定的意義', caption: '我的感受', core: true, heading: '這份肯定的意義',
        panelTitle: '這份肯定對我的意義是什麼？',
        lead: '不要只寫「很開心、很榮幸」。點一個你最有感的，再用一句話寫出是哪件事、哪句話讓你這樣覺得。',
        chipLabel: '這份肯定讓我（點一個）',
        noteLabel: '用一句話寫出是哪件事或哪句話讓你這樣覺得',
        help: '可以寫領獎那天發生的事，或誰對你說了什麼。',
        example: '頒獎那天導師特地陪我去，我才知道有人一直在支持我。',
        compose: ['copy', 'note'],
        options: {
          '發現努力有人看見': '我發現平常默默的努力，其實有人看見。',
          '更相信自己做得到': '這份肯定讓我更相信自己做得到。',
          '更感謝幫助我的人': '我更感謝一路上幫助我的老師、家人和單位。',
          '想把幫助傳下去': '受到別人的幫助，讓我也想幫助需要的人。',
          '知道自己要負起責任': '得到肯定後，我知道自己要做得更好，給別人當榜樣。',
        },
      },
      {
        key: 'honorNext', title: '接下來的行動', caption: '我要怎麼做', core: true, heading: '接下來的行動',
        panelTitle: '接下來，我要怎麼做？',
        lead: '點一個接下來的行動，再用一句話寫出具體怎麼做、怎麼確認自己有做到。',
        chipLabel: '我接下來要（點一個）',
        noteLabel: '用一句話寫出具體怎麼做、怎麼確認',
        help: '寫一件做得到、看得到的事，例如每週、每天要做什麼。',
        example: '我會用獎助學金買英文參考書，每週寫完一個單元給老師批改。',
        compose: ['copy', 'note'],
        options: {
          '把獎學金用在學習或訓練': '我會把獎學金用在學習或訓練上。',
          '繼續保持現在的習慣': '我會繼續保持現在的好習慣。',
          '訂一個具體目標': '我替自己訂下一個具體的目標。',
          '有能力時回饋別人': '等我有能力時，也想回饋、幫助別人。',
          '向幫助我的人道謝': '我會向幫助我的人表達感謝。',
        },
      },
    ],
  },
  experience: {
    completionLabel: '參加活動的五個重點（都要完成）',
    checkLine: '有寫出：參加什麼活動、我做了什麼、印象最深的一刻、我的收穫、怎麼學以致用。',
    photoHint: '研習或結業證明、活動照片、筆記或學習單都可以。2～4 張就好，存成 PDF 才不會超過 4MB。照片裡的其他人要先問過同意，或把臉遮住。',
    captionPrompt: '例如：講座中和隊友練習貼紮',
    titleTip: '可以在下面「修改標題和內文」，把活動名稱放進標題，例如：運動防護講座｜學會腳踝貼紮。',
    evidence: [
      { id: 'attend-cert', label: '研習或結業證明' },
      { id: 'event-photo', label: '活動照片' },
      { id: 'notes', label: '筆記或學習單' },
      { id: 'handout', label: '活動手冊或海報' },
    ],
    briefPriority: ['expWhat', 'expGain', 'expDo', 'expUse', 'expMoment'],
    briefVariants: [
      { order: ['expWhat', 'expDo', 'expMoment', 'expGain', 'expUse'] },
      { order: ['expWhat', 'expMoment', 'expGain', 'expDo', 'expUse'] },
      { order: ['expWhat', 'expDo', 'expGain', 'expUse', 'expMoment'], copy: ['expDo'] },
    ],
    stages: [
      {
        key: 'expWhat', title: '參加什麼', caption: '活動與原因', core: true, heading: '參加的活動',
        panelTitle: '我參加了什麼活動？',
        lead: '點一個你去參加的原因，再用一句話寫出活動名稱、時間和主辦單位。',
        chipLabel: '我去參加的原因（點一個）',
        noteLabel: '用一句話寫出活動名稱、時間和主辦單位',
        help: '照研習證明或活動海報上的名稱寫。',
        example: '高二上學期，我參加學校舉辦的運動傷害防護講座。',
        compose: ['note', 'copy'],
        options: {
          '學校或教練安排': '這是學校（或教練）安排我們參加的活動。',
          '自己有興趣報名': '我對這個主題有興趣，是自己報名參加的。',
          '想解決自己的問題': '我想找到解決自己問題的方法，所以去參加。',
          '想了解未來方向': '我想多了解未來的升學和工作方向，所以去參加。',
          '隊友或朋友邀請': '隊友邀我一起去，我也想試試看。',
        },
      },
      {
        key: 'expDo', title: '我做了什麼', caption: '活動中的我', core: true, heading: '我在活動中做的事',
        panelTitle: '我在活動中做了什麼？',
        lead: '不是只有「坐著聽」。點一個你真的有做的事，再用一句話寫出細節。',
        chipLabel: '我在活動中（點一個）',
        noteLabel: '用一句話寫出你實際做了什麼',
        help: '寫你親手做的、親口問的，或和誰一起做的。',
        example: '防護員示範腳踝貼紮後，我和隊友互相練習貼了兩次。',
        compose: ['copy', 'note'],
        options: {
          '認真聽講、做筆記': '我認真聽講，把重點記在筆記裡。',
          '動手實作或體驗': '我實際動手操作、體驗了一次。',
          '舉手提問': '我把自己的疑問提出來，請講者回答。',
          '和別人交流討論': '我和其他參加的人交流、討論。',
          '完成活動任務': '我完成了活動安排的任務。',
        },
      },
      {
        key: 'expMoment', title: '印象最深', caption: '那一刻', core: true, heading: '印象最深的一刻',
        panelTitle: '印象最深的一刻是什麼？',
        lead: '挑活動中最記得的一刻。點一個類型，再用一句話寫出那一刻的內容。',
        chipLabel: '印象最深的是（點一個）',
        noteLabel: '用一句話寫出那一刻的內容（一句話、一個畫面）',
        help: '可以寫講者說的一句話、一個示範，或一件和你想的不一樣的事。',
        example: '講者說扭傷後冰敷不是越久越好，和我以前的做法不同。',
        compose: ['copy', 'note'],
        options: {
          '一句話或一個觀念': '活動中有一句話，讓我印象很深。',
          '一個示範或畫面': '活動中有一個示範，讓我印象很深。',
          '跟我原本想的不一樣': '活動中有一件事，和我原本想的不一樣。',
          '第一次做到': '我第一次做到一件以前不會的事。',
          '遇見一個人': '我遇到一位讓我印象很深的人。',
        },
      },
      {
        key: 'expProof', title: '成果證明', caption: '證明與照片', heading: '成果與證明', photos: true,
        panelTitle: '成果證明：我有什麼可以證明？',
        lead: '點一個你有的證明，用一句話寫出證明的內容，再放上證明或照片。',
        chipLabel: '我的證明（點一個）',
        noteLabel: '用一句話寫出證明的內容（名稱、日期、時數）',
        help: '',
        example: '我留下研習證明（2 小時），還有和隊友練習貼紮的照片。',
        compose: ['copy', 'note'],
        options: {
          '研習或結業證明': '我保留了研習（結業）證明。',
          '活動照片': '我留下了參加活動的照片。',
          '筆記或學習單': '我保留了活動中寫的筆記或學習單。',
          '活動手冊或海報': '我保留了活動手冊（或海報）。',
          '作品或成果': '我留下了在活動中完成的作品。',
        },
      },
      {
        key: 'expGain', title: '我的收穫', caption: '我學到什麼', core: true, heading: '我的收穫',
        panelTitle: '我的收穫是什麼？',
        lead: '不要只寫「學到很多」。點一個你最有感的收穫，再用一句話寫出「以前怎樣，現在怎樣」。',
        chipLabel: '我的收穫（點一個）',
        noteLabel: '用一句話寫出以前和現在的差別',
        help: '',
        example: '我以前扭到腳只會冰敷，現在知道還要休息、加壓和抬高。',
        compose: ['copy', 'note'],
        options: {
          '學到一個新方法': '我學到一個可以馬上用的新方法。',
          '改變了原本的想法': '這次活動改變了我原本的想法。',
          '更了解自己': '我更了解自己的興趣和需要加強的地方。',
          '看見未來的方向': '我對未來想走的方向更清楚了。',
          '學會和別人合作': '我學到和不熟的人合作的方法。',
        },
        titles: {
          '學到一個新方法': '學到新方法', '改變了原本的想法': '改變原本的想法', '更了解自己': '更了解自己',
          '看見未來的方向': '看見未來方向', '學會和別人合作': '學會和別人合作',
        },
      },
      {
        key: 'expUse', title: '學以致用', caption: '接下來怎麼用', core: true, heading: '學以致用',
        panelTitle: '我怎麼把學到的用出來？',
        lead: '點一個你會怎麼用，再用一句話寫出具體怎麼做、怎麼確認有做到。',
        chipLabel: '我會（點一個）',
        noteLabel: '用一句話寫出具體怎麼做、怎麼確認',
        help: '',
        example: '我把貼紮步驟做成小卡，練習前和隊友互相檢查。',
        compose: ['copy', 'note'],
        options: {
          '用在訓練或生活': '我把學到的方法用在訓練或生活中。',
          '分享給隊友同學': '我把學到的內容分享給隊友和同學。',
          '繼續找資料深入': '我會繼續找資料，深入了解這個主題。',
          '報名下一階段': '我想報名進階的課程或活動。',
          '訂一個練習計畫': '我替自己訂了一個練習計畫。',
        },
      },
    ],
  },
};

export const ROUTE_IDS = ROUTES.map(route => route.id);

export function getRoute(id) {
  return ROUTES.find(route => route.id === id) ?? ROUTES[0];
}

export function getFlow(id) {
  return ROUTE_FLOWS[id] ?? null;
}

// 找某個選項欄位屬於哪一步（含選填的第二組選項）。
export function findRouteField(key) {
  for (const flow of Object.values(ROUTE_FLOWS)) {
    for (const stage of flow.stages) {
      if (stage.key === key) return { stage, options: stage.options };
      if (stage.extra?.key === key) return { stage, options: stage.extra.options };
    }
  }
  return null;
}

export const ROUTE_FIELDS = Object.values(ROUTE_FLOWS)
  .flatMap(flow => flow.stages.flatMap(stage => [stage.key, stage.extra?.key].filter(Boolean)));

export const ROUTE_EVIDENCE = Object.values(ROUTE_FLOWS).flatMap(flow => flow.evidence);

function terminated(text) {
  const value = String(text ?? '').trim().replace(/\s*\n\s*/gu, '');
  if (!value) return '';
  return /[。！？!?…][」』”’）】]*$/u.test(value) ? value : `${value.replace(/[，、,：:；;]+$/u, '')}。`;
}

function bigrams(text) {
  const chars = Array.from(String(text).normalize('NFKC').replace(/[^\p{Letter}\p{Number}]/gu, ''));
  return new Set(chars.slice(1).map((character, index) => chars[index] + character));
}

// 學生寫的句子和選項句幾乎在講同一件事時，只留學生的句子，避免段落重複。
function repeats(copy, note) {
  const a = bigrams(copy);
  const b = bigrams(note);
  if (!a.size || !b.size) return false;
  let shared = 0;
  for (const pair of a) if (b.has(pair)) shared += 1;
  return shared / Math.min(a.size, b.size) >= 0.4;
}

// 依每一步的 compose 設定，把選項句和學生寫的一句話排成段落。
export function routeSectionText(stage, state, note) {
  const chosen = stage.options[state[stage.key]] ?? '';
  const pieces = {
    copy: repeats(chosen, note) ? '' : chosen,
    extra: stage.extra ? stage.extra.options[state[stage.extra.key]] ?? '' : '',
    note: terminated(note),
  };
  return [...new Set(stage.compose.map(part => pieces[part]).filter(Boolean))].join('');
}

export const ROUTE_BRIEF_VARIANTS = 3;
const BRIEF_LIMIT = 100;

// 100 字簡述：每一步優先用學生自己寫的那一句（具體、真實），沒寫才用選項句。
export function composeRouteBrief(routeId, state, notes, variant = 0) {
  const flow = ROUTE_FLOWS[routeId];
  if (!flow) return '';
  const count = flow.briefVariants.length;
  const { order, copy = [] } = flow.briefVariants[((variant % count) + count) % count];
  const stageOf = key => flow.stages.find(stage => stage.key === key);
  // 先試學生的句子；放不下 100 字時，改用比較短的選項句；再放不下就跳過。
  const candidates = key => {
    const own = terminated(notes[key]);
    const chosen = terminated(stageOf(key)?.options[state[key]]);
    return (copy.includes(key) ? [chosen, own] : [own, chosen]).filter(Boolean);
  };
  const arrange = items => order.filter(key => items.has(key)).map(key => items.get(key)).join('');
  const picked = new Map();
  for (const key of flow.briefPriority) {
    const text = candidates(key).find(option => Array.from(arrange(new Map(picked).set(key, option))).length <= BRIEF_LIMIT);
    if (text) picked.set(key, text);
  }
  return arrange(picked);
}

export function routeTitle(routeId, state, subjectFallback = '') {
  const flow = ROUTE_FLOWS[routeId];
  if (!flow) return '';
  const titleOf = key => findRouteField(key)?.stage.titles?.[state[key]] ?? '';
  if (routeId === 'honor') {
    const subject = titleOf('honorWhat') || subjectFallback || '獲得肯定';
    const topic = titleOf('honorWhy') || titleOf('honorKeep');
    return topic ? `${subject}｜${topic}` : `${subject}的經歷`;
  }
  const subject = subjectFallback || '活動參與';
  const topic = titleOf('expGain');
  return topic ? `${subject}｜${topic}` : `${subject}紀錄`;
}

// 高職版：把「得到肯定」「參加活動」裡帶運動味的選項和範例，換成實習、檢定、職場情境。
// rename 的格式：舊選項 → [新選項, 新的段落句, 新的標題用詞（選填）]。
const TRACK_ROUTE_OVERRIDES = {
  vocational: {
    routes: {
      cycle: {
        detail: '實作、考證照、比賽、當幹部、當志工、做專題。過程中有卡關、有調整。',
        proof: '手上的證明多半是：實作紀錄、評分表、證照、作品、活動照片',
      },
      experience: {
        detail: '講座、研習、營隊、參訪、職場體驗。重點是看到、學到什麼。',
        proof: '手上的證明多半是：研習證明、活動照片、筆記或工作日誌',
      },
    },
    flows: {
      honor: {
        titleTip: '可以在下面「修改標題和內文」，把獎項名稱放進標題，例如：勤學獎助學金｜兼顧實習與課業。',
        stages: {
          honorWhat: { rename: { '運動表現獎': ['技能表現獎', '這是一份肯定我專業技能表現的獎項。', '技能表現獎'] } },
          honorWhy: {
            example: '從高一到現在，我每天準時到校，實習課從沒缺課。',
            rename: { '兼顧訓練和課業': ['兼顧實習和課業', '我平常兼顧實習和課業，兩邊都沒有放下。', '兼顧實習與課業'] },
          },
          honorKeep: {
            rename: { '和同學隊友互相打氣': ['和同學互相打氣', '我和同學互相提醒，也互相打氣。', '和同學一起堅持'] },
            extraRename: {
              '訓練和課業時間很緊': ['打工或練技能時間很緊', '放學後要打工或練技能，能讀書的時間比別人少。'],
              '上學或訓練路途遠': ['上學路途遠', '我家離學校比較遠，每天通勤要花不少時間。'],
              '受傷或身體不舒服': ['受傷或身體不舒服', '我曾經受傷或身體不舒服，上課和實習都受到影響。'],
            },
          },
          honorNext: {
            example: '我會用獎助學金報名乙級檢定，每週練一次術科給老師看。',
            rename: { '把獎學金用在學習或訓練': ['把獎學金用在學習或考照', '我會把獎學金用在學習或準備檢定上。'] },
          },
        },
      },
      experience: {
        captionPrompt: '例如：講座中練習穿戴安全護具',
        titleTip: '可以在下面「修改標題和內文」，把活動名稱放進標題，例如：工業安全講座｜學會檢查護具。',
        stages: {
          expWhat: {
            example: '高二上學期，我參加學校舉辦的業師講座，主題是工業安全。',
            rename: {
              '學校或教練安排': ['學校或老師安排', '這是學校（或老師）安排我們參加的活動。'],
              '隊友或朋友邀請': ['同學或朋友邀請', '同學邀我一起去，我也想試試看。'],
            },
          },
          expDo: { example: '講師示範安全護具的穿法後，我和同學互相檢查了一次。' },
          expMoment: { example: '講師說很多工安意外，都發生在「只差一下下」的時候。' },
          expProof: { example: '我留下研習證明（2 小時），還有練習穿戴護具的照片。' },
          expGain: { example: '我以前覺得護目鏡很麻煩，現在知道它能擋住噴出來的碎屑。' },
          expUse: {
            example: '我把護具檢查步驟寫成小卡，每次進實習工場前先看一次。',
            rename: {
              '用在訓練或生活': ['用在實習或生活', '我把學到的方法用在實習課或生活中。'],
              '分享給隊友同學': ['分享給同學', '我把學到的內容分享給同學。'],
            },
          },
        },
      },
    },
  },
};

function renamedOptions(options, renames = {}) {
  return Object.fromEntries(Object.entries(options).map(([label, copy]) => {
    const swap = renames[label];
    return swap ? [swap[0], swap[1]] : [label, copy];
  }));
}

function renamedTitles(titles, renames = {}) {
  if (!titles) return titles;
  return Object.fromEntries(Object.entries(titles).map(([label, title]) => {
    const swap = renames[label];
    return swap ? [swap[0], swap[2] ?? title] : [label, title];
  }));
}

// 依版本調整路線內容。每次載入頁面只有一個版本，所以在開頁時套用一次。
export function applyRouteTrack(trackId) {
  const override = TRACK_ROUTE_OVERRIDES[trackId];
  if (!override) return;
  for (const route of ROUTES) Object.assign(route, override.routes?.[route.id]);
  for (const [flowId, change] of Object.entries(override.flows ?? {})) {
    const flow = ROUTE_FLOWS[flowId];
    const { stages = {}, ...fields } = change;
    Object.assign(flow, fields);
    for (const stage of flow.stages) {
      const edit = stages[stage.key];
      if (!edit) continue;
      if (edit.example) stage.example = edit.example;
      if (edit.rename) {
        stage.titles = renamedTitles(stage.titles, edit.rename);
        stage.options = renamedOptions(stage.options, edit.rename);
      }
      if (edit.extraRename && stage.extra) stage.extra.options = renamedOptions(stage.extra.options, edit.extraRename);
    }
  }
}
