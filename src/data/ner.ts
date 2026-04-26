/**
 * 從 description 文字抽取領域特殊欄位（音樂：作曲家/曲目/演出者；展覽：藝術家/策展人）。
 *
 * 策略：MOC API 的 description 是自由格式 plain text，但策展人/演出者常用固定 label：
 *   「演出者：◯◯◯、◯◯◯」
 *   「作曲：莫札特」
 *   「曲目：A. 巴赫－大提琴組曲 / B. 莫札特－鋼琴協奏曲」
 *   「藝術家：◯◯◯」
 *   「策展人：◯◯◯」
 *   「展品：油畫、雕塑」
 *
 * 用 regex 抓這些 label 後緊跟的「值」，到下個換行 / 句末。
 * 結果可空（很多活動沒寫明）— 不影響顯示。
 */

import type { Event } from '../types/event';

interface NerOutput {
  music?: NonNullable<Event['music']>;
  exhibition?: NonNullable<Event['exhibition']>;
}

/** 解析 label 後的內容；多人/多項用 、,，/／·· 分隔 */
function splitItems(s: string): string[] {
  return s
    .split(/[、，,\/／·•]/)
    .map((x) => x.trim())
    .filter((x) => x.length > 0 && x.length < 60);
}

function captureAfter(text: string, labels: string[]): string | null {
  for (const label of labels) {
    // 「作曲家：…」「作曲家:…」「作曲家】…」「作曲：…」
    const re = new RegExp(`${label}[：:】]\\s*([^\\n。；;]+)`, 'u');
    const m = text.match(re);
    if (m && m[1]) return m[1].trim();
  }
  return null;
}

export function extractDomainFields(text: string | undefined, category: Event['category']): NerOutput {
  if (!text) return {};
  const out: NerOutput = {};

  if (category === 'music' || category === 'drama' || category === 'dance') {
    const performers = captureAfter(text, [
      '演出者', '演出', '主演', '指揮', '主奏', '獨奏', '主唱', '演奏',
    ]);
    const composers = captureAfter(text, ['作曲家', '作曲', '原曲']);
    const program = captureAfter(text, ['曲目', '節目', '曲目包含', '演出曲目']);

    // 補抓「由 ◯◯◯ 演出」「◯◯◯ 領銜」這種非 label 句型
    const byPhrase = text.match(/由\s*([一-龥\w・·、，,\s]{2,40}?)\s*(?:演出|主演|指揮|帶來|擔綱)/u);
    const conductor = text.match(/(?:指揮|conductor)[／\/:：\s]+([一-龥A-Za-z·\s]{2,30})/u);

    const collected: { performers: string[]; composers: string[]; program: string[] } = {
      performers: [],
      composers: [],
      program: [],
    };
    if (performers) collected.performers.push(...splitItems(performers));
    if (composers) collected.composers.push(...splitItems(composers));
    if (program) collected.program.push(...splitItems(program));
    if (byPhrase?.[1]) collected.performers.push(...splitItems(byPhrase[1]));
    if (conductor?.[1]) collected.performers.push(`${conductor[1].trim()}（指揮）`);

    // 去重
    const dedup = (a: string[]) => Array.from(new Set(a));
    if (collected.performers.length || collected.composers.length || collected.program.length) {
      out.music = {};
      if (collected.performers.length) out.music.performers = dedup(collected.performers);
      if (collected.composers.length) out.music.composers = dedup(collected.composers);
      if (collected.program.length) out.music.program = dedup(collected.program);
    }
  }

  if (category === 'exhibition') {
    const artists = captureAfter(text, ['藝術家', '參展藝術家', '創作者']);
    const curator = captureAfter(text, ['策展人', '策展']);
    const medium = captureAfter(text, ['展品', '媒材', '類型']);
    if (artists || curator || medium) {
      out.exhibition = {};
      if (artists) out.exhibition.artists = splitItems(artists);
      if (curator) out.exhibition.curator = curator;
      if (medium) out.exhibition.medium = medium;
    }
  }

  return out;
}
