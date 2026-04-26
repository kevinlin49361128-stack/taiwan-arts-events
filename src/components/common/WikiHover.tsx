import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchWikiSummary, lookupWikiCached, type WikiSummary } from '../../lib/wikipedia';
import type { LangCode } from '../../i18n';
import './WikiHover.css';

interface Props {
  /** 顯示文字（也是預設 Wikipedia 查詢詞） */
  term: string;
  /** 自訂查詢詞（如顯示「莫札特」但查 "Wolfgang Amadeus Mozart"） */
  query?: string;
}

/**
 * 將文字包成可 hover 的「Wikipedia 預覽」連結。
 * Hover 0.5 秒後背景查 Wikipedia，得到資料後浮出 popover。
 * 不阻塞、不失敗時自動隱藏（無資料就跟一般文字相同顯示）。
 */
export function WikiHover({ term, query }: Props) {
  const { i18n } = useTranslation();
  const lang = (i18n.language as LangCode) || 'zh';
  const q = query || term;
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<WikiSummary | null | undefined>(() =>
    lookupWikiCached(q, lang),
  );
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setData(lookupWikiCached(q, lang));
  }, [q, lang]);

  const onEnter = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(async () => {
      if (data === undefined) {
        const result = await fetchWikiSummary(q, lang);
        setData(result);
      }
      setOpen(true);
    }, 350);
  };

  const onLeave = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setOpen(false);
  };

  // 沒資料 → 退化成普通 span
  const hasData = data !== undefined && data !== null;

  return (
    <span
      className={'wiki-hover' + (hasData ? ' wiki-hover--linked' : '')}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
    >
      {term}
      {open && hasData && data && (
        <span className="wiki-hover__popover" role="tooltip">
          {data.thumbnailUrl && (
            <span className="wiki-hover__thumb">
              <img src={data.thumbnailUrl} alt="" loading="lazy" />
            </span>
          )}
          <span className="wiki-hover__body">
            <strong className="wiki-hover__title">{data.title}</strong>
            {data.description && (
              <span className="wiki-hover__desc">{data.description}</span>
            )}
            <span className="wiki-hover__extract">
              {data.extract.length > 200 ? `${data.extract.slice(0, 200)}…` : data.extract}
            </span>
            <a
              className="wiki-hover__link"
              href={data.pageUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Wikipedia →
            </a>
          </span>
        </span>
      )}
    </span>
  );
}
