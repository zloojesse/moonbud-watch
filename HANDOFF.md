# 月芽守夜｜維護交接

版本 6.3：兩章十二關，動畫三段九幕，18 封信。第三章只有迷霧，不可遊玩。這份文件描述專案，不代表 GitHub 或 Cloudflare 已授予任何新權限。

## 執行與驗收

靜態網站，無打包步驟。從專案根目錄執行。使用近期 Node.js（22.13+，含 node:sqlite）與 Chrome。瀏覽器測試用 playwright-core，不是網站執行期相依套件。

```sh
node backend/test.mjs
npm install --no-save --package-lock=false playwright-core
node tests/cinema.cjs
node tests/phone.cjs
node tests/phone.cjs https://zloojesse.github.io/moonbud-watch/
```

- 第一項在記憶體 SQLite 驗證 12 關伺服器回放、越關拒絕、總分排序、移轉與同一關不重複累加。包含第二章提前或延遲兩秒、漏怪扣心與失信測試。
- 手機測試在獨立 Chrome 訪客環境執行，介面用 tap、戰鬥以 step() 快進，不是原速人類試玩。驗收 36 星、18 封信、故事重播、進度保留、舊 6 關存檔直接續 7、四種尺寸的底卡。線上模式比對各腳本及樣式並讀榜，不會送出分數。設定 SHOTS 為已存在的資料夾可留截圖。
- 補做人工測試：動畫自動播放、ESC、直橫切換、網路中斷後恢復、同瀏覽器用原角色續玩。測試資料不要寫入正式榜單。

## 專案路徑

- index.html 控制載入順序。levels.js 建立第一章，chapter2.js 追加第二章。新增章節必須同時載入網頁與 backend/worker.mjs，並在兩端相同位置載入。關卡索引不可重排；網址和儲存鍵不能換。
- engine.js 為瀏覽器及 Worker 共用的 20 Hz 戰鬥模擬。操作 log 只傳時間、動作、格子。不可用隨機值或實際時鐘改變戰鬥。每波目前停船排漏怪時設定 lostShips bit；戰役只記最佳星數，信件只在通關後累積。改規則前須考慮待同步回放及歷史排行可比性。
- game.js 控制對局與結算，library.js 管圖鑑、訪客、別名、送分佇列與啟動。upgrade.js/css 是底部卡片。art.js、world.css、sea-art.js、sea.css 提供兩章美術。atlas.js / atlas-art.js 管每六站一頁的地圖與迷霧。journey.js/css 管信件、停船、故事簿；cinema.js/css 是獨立動畫，playFilm(key, done) 只回呼一次。新玩家先看 opening，六關過接 crossing，十二關過接 ending。重播不會重複送分。
- localStorage：moonbud-campaign-v1 星數、moonbud-id 瀏覽器識別碼、night4-name 暱稱（空字串為訪客）、night4-me / night4-queue 已驗分摘要與待送對局、night4-mail-* 每關三封信位元、night4-seen-* 已播動畫。非跨裝置帳號。不得將個人識別碼或存檔提交 Git。
- 後續擴充注意：第 13 關前補章名、地圖美術、郵件對應、關卡策略、故事節點、測試及未發布關卡拒絕邊界。不要把測試關卡當成已發布資料。

## 發布與回復

1. 確認 origin 為 zloojesse/moonbud-watch，保留其他工作。只用已獲授權的 GitHub、Cloudflare 登入；憑證不進 repo。先跑本機測試。
2. 後端是獨立的 Cloudflare Worker moonbud-ranks，D1 綁定 DB，另有 SUBMIT 限流。Git push 不會更新 Worker。現有正式 D1 已移除六關上限並保留舊表，**絕不可重跑 expand-campaign.sql**。schema.sql 供新資料庫使用。不要清空正式資料。只改前端不需重部署 Worker。
3. 改動模擬或關卡後，確保舊前端相容，再於 backend/ 使用已授權的 Wrangler 執行 wrangler deploy。GET https://moonbud-ranks.zloojesse.workers.dev/campaign 是公開前十；POST /campaign?stage=N 由遊戲送回放。/ranks 是舊版兼容端點。
4. 遞增 index.html 引用的 CSS/JS 版本，推送 main 至既有 GitHub Pages。唯一對外入口 https://zloojesse.github.io/moonbud-watch/ ，不在分享網址加版本號。確認 Pages 建置的 SHA，再跑上述線上測試；若仍是舊快取，等首頁同步後重驗。
5. 出錯時用 git revert 回復指定更新，先確認新舊用戶端與已開放關卡的相容性。必要時另從 Cloudflare 版本紀錄回復相容 Worker；勿回滾玩家資料。靜態頁面回復不會自動回復 Worker。

## 6.1 動畫製作

- film-world.js：村莊、王城、海霧、黎明，每景 sky / far / near 三層。film-cast.js：主角與守燈人共用五種姿勢，filmCast.anchor(who,pose) 為局部手心座標。鈴蘭、星環后、燈船和潮獸使用原遊戲 art()，改圖記得一起比對。
- film-direction.js：每鏡一次建立 SVG，seek(t) 接收鏡內秒數，操控攝影機、道具、粒子與關節。camera 的視差深度按層分開；轉場時間正規化必須限制在 0 到 1，否則星圖與光暈會在鏡頭結束前持續放大。
- cinema.js / cinema.css：playFilm(key, done) 管唯一播放器。三段各三鏡，每鏡 6 秒。視窗隱藏時暫停；重播、跳過、Esc、結束必須只結算一次。開聲時以原生音訊時間為準，靜音時改用畫面時鐘。
- film-audio.js：filmScore(ctx,key,index,startAt,offset) 使用 Web Audio 合成，回傳停止函式。時長變更須同步導演時間軸、配樂與播放器。不必上傳外部音樂。
- tests/cinema.cjs：可傳入正式網址，檢查開聲、暫停、重播、橫豎尺寸、連續拖曳及鏡頭縮放上限。發版後再跑 tests/phone.cjs 驗收主線。


## 6.2 手機播放

- 入口維持 https://zloojesse.github.io/moonbud-watch/ ，只在修改過的資源更新版本參數。sound.js 共用一個原生 audio 播放器；布陣和戰鬥循環播放村莊或霧海，同章不重頭，動畫切換音軌。音效用 Web Audio 疊加。音樂與音效預設開，只有玩家靜音才記 moonbud-muted=1，與星數、信件、暱稱無關。
- 若手機拒絕自動播放，故事停在原處，提供「點一下，有聲開始」及「靜音繼續」。play() 必須在手勢中直接呼叫，不可等待其他非同步工作；受阻不代表玩家選了靜音。切到背景會暫停。
- 重新製作：從專案根目錄執行 node tests/render-audio.cjs（Chrome、playwright-core、FFmpeg，讀 film-audio.js）與 python3 tests/compose-bgm.py（NumPy、FFmpeg）。將 audio/ 五首 MP3 一起提交。
- 安裝 WebKit：node node_modules/playwright-core/cli.js install webkit。執行 node tests/audio.cjs https://zloojesse.github.io/moonbud-watch/ 或傳同源測試網站根網址。Chrome、WebKit 均為桌面模擬手機觸控，核對音檔、解碼波形、播放時鐘、布陣音效、靜音及重載、原速序幕接回配樂；Chrome 另量測媒體輸出波形。phone、cinema 測試固定走靜音路徑。
- 實機另驗：iPhone Safari、Android Chrome、Telegram 內建瀏覽器，確認首次開啟或點一次聽見、三聲鈴與配樂、切背景再回來、靜音重開。桌面測試不能證明實機喇叭出聲。

## 6.3 守夜少女

- film-cast.js 的 heroine 共用同一張四分之三側臉，眼睛在局部原點眨眼，視線依姿勢偏移。改動後比對序幕 4、7、15 秒及間章 4、15 秒的五種姿勢，避免把側面鼻尖疊在正面五官上。守燈人獨立繪製。
