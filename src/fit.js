// 把成果排進「一張 A4」：PDF、Word 和網頁預覽共用同一份排版計畫。
// 做法：
//   1. 文字欄由上往下放段落，放不下的段落移到照片欄（照片下方）。
//   2. 兩欄都放不下時，字體和照片一起等比例縮小，直到整份放進一頁。
//   3. 縮到最小還放不下，才讓 PDF 換到第 2 頁，並提醒學生刪短。

export const MAX_PHOTOS = 3;

export const PAGE_WIDTH = 595.28;
export const PAGE_HEIGHT = 841.89;
export const MARGIN = 48;
export const GUTTER = 24;
export const COLUMN_WIDTH = (PAGE_WIDTH - 2 * MARGIN - GUTTER) / 2;
export const BODY_BOTTOM = PAGE_HEIGHT - MARGIN;

export const FONT = '"Noto Sans TC", "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

// 最小縮到 72%（內文約 8.3pt），再小就不好讀了。
export const MIN_SCALE = 0.72;
const SCALE_STEP = 0.04;

// 照片最高多少 pt：張數越多，每張越矮，留位置給文字。
const PHOTO_MAX_HEIGHT = { 1: 230, 2: 190, 3: 150 };

export function metrics(scale = 1) {
  const count = value => value * scale;
  return {
    scale,
    body: count(11.5),
    line: count(18),
    heading: count(13.5),
    headingHeight: count(24),
    caption: count(9.5),
    captionLine: count(15),
    gap: count(15),
    photoGap: count(6),
  };
}

export function photoMaxHeight(count, scale = 1) {
  return (PHOTO_MAX_HEIGHT[Math.min(Math.max(count, 1), MAX_PHOTOS)] ?? PHOTO_MAX_HEIGHT[MAX_PHOTOS]) * scale;
}

export function font(size, weight = 400) {
  return `${weight} ${size}px ${FONT}`;
}

const wordSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('zh-Hant', { granularity: 'word' })
  : null;
const characterSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('zh-Hant', { granularity: 'grapheme' })
  : null;

export function wrapText(context, text, width, typeface) {
  context.font = typeface;
  return String(text).replace(/\r\n?/g, '\n').split('\n').flatMap(paragraph => {
    const tokens = wordSegmenter
      ? Array.from(wordSegmenter.segment(paragraph.trim()), part => part.segment)
      : paragraph.trim().match(/[\p{Script=Latin}\d]+|./gu) ?? [];
    const lines = [];
    let current = '';

    for (const token of tokens) {
      const candidate = (current + token).trimStart();
      const overhang = /^[，。！？：；、）】」』》…]$/u.test(token) ? 8 : 0;
      if (context.measureText(candidate).width <= width + overhang) {
        current = candidate;
        continue;
      }
      if (current) lines.push(current.trimEnd());
      current = token.trimStart();
      if (context.measureText(current).width <= width) continue;

      const characters = characterSegmenter
        ? Array.from(characterSegmenter.segment(current), part => part.segment)
        : Array.from(current);
      current = '';
      for (const character of characters) {
        if (current && context.measureText(current + character).width > width) {
          lines.push(current.trimEnd());
          current = '';
        }
        current += character;
      }
    }
    lines.push(current.trimEnd());
    return lines;
  });
}

// 第 1 頁標題區的高度（和 pdf.js 的 drawHeader 一樣算法），回傳內文開始的 y。
export function headerBottom(context, report, pageNumber = 1) {
  let y = MARGIN + 12;
  const width = PAGE_WIDTH - 2 * MARGIN;
  const title = String(report.title || '多元學習成果').trim() || '多元學習成果';
  const typeLabel = String(report.typeLabel ?? '').trim();
  if (pageNumber === 1 && typeLabel && typeLabel !== title) {
    y += wrapText(context, typeLabel, width, font(10, 700)).length * 17;
  }
  const titleSize = pageNumber === 1 ? 23 : 14;
  y += wrapText(context, title, width, font(titleSize, 700)).length * titleSize * 1.35;
  if (pageNumber === 1) {
    const meta = [report.name, report.department, report.date]
      .map(value => String(value ?? '').trim()).filter(Boolean).join('　·　');
    if (meta) y += 4 + wrapText(context, meta, width, font(10)).length * 15;
  }
  return y + 27;
}

export function photoSize(photo, count, scale = 1) {
  const width = Number(photo.width) > 0 ? Number(photo.width) : 4;
  const height = Number(photo.height) > 0 ? Number(photo.height) : 3;
  const ratio = Math.min(COLUMN_WIDTH / width, photoMaxHeight(count, scale) / height);
  return { width: width * ratio, height: height * ratio };
}

let measureContext = null;
function measuring() {
  if (!measureContext) {
    const canvas = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
    measureContext = canvas.getContext('2d');
  }
  return measureContext;
}

function sectionHeight(context, section, m) {
  const lines = wrapText(context, String(section.text).trim(), COLUMN_WIDTH, font(m.body)).length;
  return (section.heading ? m.headingHeight : 0) + lines * m.line + m.gap;
}

function photosHeight(context, photos, m) {
  return photos.reduce((total, photo, index) => {
    const { height } = photoSize(photo, photos.length, m.scale);
    const caption = String(photo.caption ?? '').trim();
    const lines = caption ? wrapText(context, caption, COLUMN_WIDTH, font(m.caption)).length : 0;
    return total + (index === 0 ? m.headingHeight : 0) + height + (lines ? m.photoGap + lines * m.captionLine : 0) + m.gap;
  }, 0);
}

// 回傳 { scale, main, side, fits, story }：
//   main：文字欄的段落；side：照片欄（照片下方）或第二欄的段落。
export function planA4(report, context = measuring()) {
  const sections = (report.sections ?? []).filter(section => String(section.text ?? '').trim());
  const photos = (report.photos ?? []).slice(0, MAX_PHOTOS);
  if (!photos.length && sections.length === 1 && sections[0].id === 'story') {
    return { scale: 1, main: sections, side: [], fits: true, story: true };
  }
  const available = BODY_BOTTOM - headerBottom(context, report);
  let plan = null;
  for (let scale = 1; scale >= MIN_SCALE - 1e-6; scale -= SCALE_STEP) {
    const m = metrics(scale);
    const heights = sections.map(section => sectionHeight(context, section, m));
    // 每一欄最後一段的間距不佔空間。
    const used = list => Math.max(0, list.reduce((sum, value) => sum + value, 0) - m.gap);
    let split;
    let fits;
    if (photos.length) {
      const photoPart = photosHeight(context, photos, m);
      split = 0;
      while (split < heights.length && used(heights.slice(0, split + 1)) <= available) split += 1;
      const rest = heights.slice(split);
      const sideHeight = rest.length ? photoPart + used(rest) : photoPart - m.gap;
      fits = sideHeight <= available;
    } else {
      // 沒有照片：找讓兩欄最平均的分法。
      split = Math.ceil(heights.length / 2);
      let best = Infinity;
      for (let index = 0; index <= heights.length; index += 1) {
        const tallest = Math.max(used(heights.slice(0, index)), used(heights.slice(index)));
        if (tallest < best) { best = tallest; split = index; }
      }
      fits = best <= available;
    }
    plan = { scale: Math.round(scale * 100) / 100, main: sections.slice(0, split), side: sections.slice(split), fits, story: false };
    if (fits) return plan;
  }
  return plan ?? { scale: 1, main: sections, side: [], fits: true, story: false };
}
