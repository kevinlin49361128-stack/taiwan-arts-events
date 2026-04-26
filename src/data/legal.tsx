import type { ReactNode } from 'react';
import type { LangCode } from '../i18n';

export type LegalKind = 'privacy' | 'terms';

export interface LegalContent {
  title: string;
  effective: string;
  body: ReactNode;
}

const TR: Record<LegalKind, Record<LangCode, LegalContent>> = {
  privacy: {
    zh: {
      title: '隱私權政策',
      effective: '生效日期 2026-04-26',
      body: (
        <>
          <h3>一、TL;DR</h3>
          <p>
            <strong>本 APP 完全不收集任何個人識別資料（PII）、不追蹤使用者行為、不使用 Cookie、不傳送資料到我方伺服器。</strong>
            我方沒有伺服器接收使用者資料。
          </p>

          <h3>二、本機儲存</h3>
          <p>為提供基本功能，APP 在你的裝置 localStorage 中保存以下「僅供本機使用」的資料：</p>
          <table>
            <thead><tr><th>項目</th><th>用途</th></tr></thead>
            <tbody>
              <tr><td>theme:v1</td><td>你選的主題</td></tr>
              <tr><td>lang:v1</td><td>你選的語言</td></tr>
              <tr><td>favorites:v1</td><td>你 ⭐ 收藏的活動 ID</td></tr>
              <tr><td>geocode:v1</td><td>地址 → 座標補位快取</td></tr>
              <tr><td>opentix:v1</td><td>OPENTIX 節目資訊快取</td></tr>
              <tr><td>wiki:v1</td><td>Wikipedia 摘要快取</td></tr>
            </tbody>
          </table>
          <p>這些資料<strong>只存在你的裝置</strong>，從不傳送到我方或第三方。可隨時透過瀏覽器設定 → 清除網站資料完全刪除。</p>

          <h3>三、第三方服務（資料流向）</h3>
          <p>APP 在執行時會請求下列第三方公開服務以取得內容：</p>
          <table>
            <thead><tr><th>服務</th><th>取得內容</th><th>傳送資料</th></tr></thead>
            <tbody>
              <tr><td>文化部全國藝文活動資訊系統</td><td>活動列表 JSON</td><td>僅 IP（HTTP 標準）</td></tr>
              <tr><td>OpenStreetMap / CartoDB / Wikimedia Maps</td><td>地圖 tile</td><td>IP + 你瀏覽的地圖區域</td></tr>
              <tr><td>Nominatim (OSM)</td><td>地址→座標補位</td><td>IP + 查詢地址</td></tr>
              <tr><td>Wikipedia</td><td>人物／場館百科摘要</td><td>IP + 你 hover 的詞</td></tr>
              <tr><td>Google Translate（你主動點才會）</td><td>翻譯</td><td>IP + 你選的文字</td></tr>
              <tr><td>Google Calendar / Outlook（你主動點才會）</td><td>開啟其新增事件頁</td><td>預填的活動資訊</td></tr>
            </tbody>
          </table>
          <p><strong>我方不從以上服務取得任何使用者資料。</strong>各服務有其自己的隱私政策。</p>

          <h3>四、無分析、無追蹤</h3>
          <p>本 APP <strong>不使用</strong> Google Analytics、Facebook Pixel、廣告追蹤、Cookie 同意彈窗等任何使用者行為追蹤工具。</p>

          <h3>五、年齡限制</h3>
          <p>本 APP 內容適合所有年齡層（4+）。不收集兒童資料（無資料收集即無此問題）。</p>

          <h3>六、變更</h3>
          <p>若隱私政策有變更，會更新此文件的「生效日期」並透過 GitHub commits 公開可追溯。</p>
        </>
      ),
    },
    en: {
      title: 'Privacy Policy',
      effective: 'Effective 2026-04-26',
      body: (
        <>
          <h3>1. TL;DR</h3>
          <p>
            <strong>This app collects ZERO personally identifiable information (PII), does NOT track user behavior, uses NO cookies, and sends NO data to our servers.</strong>
            We do not operate a server that receives user data.
          </p>

          <h3>2. Local Storage</h3>
          <p>For basic functionality, the app stores the following on your device's localStorage (local-only, never transmitted):</p>
          <ul>
            <li><code>theme:v1</code> — Theme choice</li>
            <li><code>lang:v1</code> — Language</li>
            <li><code>favorites:v1</code> — Favorited event IDs</li>
            <li><code>geocode:v1</code> — Address→coordinate cache</li>
            <li><code>opentix:v1</code> — OPENTIX programme cache</li>
            <li><code>wiki:v1</code> — Wikipedia summary cache</li>
          </ul>
          <p>This data lives <strong>only on your device</strong> and is never sent to us or any third party.</p>

          <h3>3. Third-Party Services</h3>
          <p>At runtime, the app requests public services to fetch content:</p>
          <ul>
            <li>Taiwan MOC (cloud.culture.tw) — Event JSON</li>
            <li>OpenStreetMap / CartoDB / Wikimedia Maps — Map tiles</li>
            <li>Nominatim (OSM) — Geocoding</li>
            <li>Wikipedia — Person/venue summaries</li>
            <li>Google Translate (only when you tap Translate)</li>
            <li>Google Calendar / Outlook (only when you tap Add to Calendar)</li>
          </ul>
          <p><strong>We receive no user data from any of these.</strong> Each service has its own privacy policy.</p>

          <h3>4. No Analytics, No Tracking</h3>
          <p>This app uses <strong>NO</strong> Google Analytics, Facebook Pixel, ad tracking, or any user behavior tracking.</p>

          <h3>5. Age</h3>
          <p>Suitable for all ages (4+). No child data is collected.</p>

          <h3>6. Changes</h3>
          <p>Updates to this policy update the "Effective" date and are publicly auditable in GitHub commits.</p>
        </>
      ),
    },
    ja: {
      title: 'プライバシーポリシー',
      effective: '施行日 2026-04-26',
      body: (
        <>
          <h3>1. 要点</h3>
          <p>
            <strong>本アプリは個人情報（PII）を一切収集しません。ユーザー行動を追跡せず、Cookie を使用せず、当方のサーバーへデータを送信しません。</strong>
          </p>

          <h3>2. ローカルストレージ</h3>
          <p>基本機能のため、ブラウザの localStorage に以下のデータを保存します（端末内のみ）。</p>
          <ul>
            <li><code>theme:v1</code> — テーマ選択</li>
            <li><code>lang:v1</code> — 言語選択</li>
            <li><code>favorites:v1</code> — お気に入りイベント ID</li>
            <li><code>geocode:v1 / opentix:v1 / wiki:v1</code> — キャッシュ</li>
          </ul>

          <h3>3. 第三方サービス</h3>
          <p>実行時に文化部 API、OSM/Carto 地図タイル、Wikipedia 等の公開サービスを利用します。送信は IP と取得 URL のみ。</p>

          <h3>4. 解析・追跡なし</h3>
          <p>Google Analytics 等の追跡ツールは一切使用しません。</p>

          <h3>5. 年齢</h3>
          <p>全年齢対象（4+）。子供のデータも一切収集しません。</p>
        </>
      ),
    },
  },

  terms: {
    zh: {
      title: '使用條款',
      effective: '生效日期 2026-04-26',
      body: (
        <>
          <h3>一、軟體性質</h3>
          <p>本 APP 為<strong>免費</strong>、<strong>開源</strong>（MIT License）、<strong>無廣告</strong>、<strong>無內購</strong>之社群作品，由志願者維護。並非任何政府或商業機構發行。</p>

          <h3>二、資料正確性</h3>
          <p>活動資料來自文化部全國藝文活動資訊系統（cloud.culture.tw）等公開資料來源。我方僅做格式轉換與顯示，<strong>不對活動內容、時間、地點、票價、是否如期舉行等正確性負責</strong>。出發前請至活動「官方頁」或「售票頁」確認最新資訊。</p>

          <h3>三、智慧財產權</h3>
          <ul>
            <li>APP 程式碼以 MIT License 釋出</li>
            <li>活動資料著作權屬原主辦單位／文化部開放授權</li>
            <li>場館圖片著作權屬原作者</li>
            <li>地圖 tile 來自 OpenStreetMap / CartoDB / Wikimedia，遵守其各自授權</li>
            <li>字體：Google Fonts（Open Font License）</li>
          </ul>

          <h3>四、限制</h3>
          <ul>
            <li>不得用於商業活動轉售</li>
            <li>不得移除「資料來源」或著作權聲明</li>
            <li>不得進行高頻爬蟲式查詢</li>
          </ul>

          <h3>五、免責</h3>
          <p>APP 以「現況」（AS IS）提供，<strong>不擔保</strong>活動資料正確、服務不中斷、與第三方服務的整合永久可用。不對因使用本 APP 造成的任何損失負責。</p>
        </>
      ),
    },
    en: {
      title: 'Terms of Use',
      effective: 'Effective 2026-04-26',
      body: (
        <>
          <h3>1. Nature</h3>
          <p>This is a <strong>free</strong>, <strong>open-source</strong> (MIT), <strong>ad-free</strong>, <strong>no-IAP</strong> community project maintained by volunteers.</p>

          <h3>2. Data Accuracy</h3>
          <p>Event data comes from public sources (Taiwan MOC API et al). We only reformat and display. <strong>We are NOT responsible for accuracy</strong> of event content, time, venue, ticket pricing, or whether the event happens as scheduled.</p>

          <h3>3. Intellectual Property</h3>
          <ul>
            <li>App source: MIT License</li>
            <li>Event data: copyrights with original organizers</li>
            <li>Map tiles: OSM / Carto / Wikimedia, each under their own terms</li>
            <li>Fonts: Google Fonts (Open Font License)</li>
          </ul>

          <h3>4. Restrictions</h3>
          <ul>
            <li>Not for commercial resale</li>
            <li>Do not remove attributions or copyright notices</li>
            <li>No abusive scraping</li>
          </ul>

          <h3>5. Disclaimer</h3>
          <p>"AS IS". We make NO warranty of accuracy, availability, or continued third-party integration. We are not liable for any losses.</p>
        </>
      ),
    },
    ja: {
      title: '利用規約',
      effective: '施行日 2026-04-26',
      body: (
        <>
          <h3>1. 性質</h3>
          <p>無料・オープンソース（MIT）・広告なし・課金なしのコミュニティプロジェクトです。</p>

          <h3>2. データ正確性</h3>
          <p>イベント情報は公開データ（文化部 API 等）由来。<strong>正確性は保証しません</strong>。出発前に公式ページで確認してください。</p>

          <h3>3. 知的財産</h3>
          <p>ソースは MIT。イベント情報の著作権は主催者／MOC 公開ライセンスに属します。</p>

          <h3>4. 免責</h3>
          <p>「現状有姿」で提供。本アプリ利用に起因する損失について一切責任を負いません。</p>
        </>
      ),
    },
  },
};

export function getLegalContent(kind: LegalKind, lang: LangCode): LegalContent {
  return TR[kind][lang] ?? TR[kind].zh;
}
