# 月芽守夜｜跨 Agent 維護交接

## 1. 交接快照｜2026-12-16

**先玩 [正式版](https://zloojesse.github.io/moonbud-watch/)，再看 [逐關攻略](README.md)。** 原創手機優先的三路塔防。玩家在月芽村護住最後的火，過星環城後帶信去霧海；第七盞燈不是另一座燈塔，而是接力發光的船隊。擴寫時從這裡接，不要讓舊玩家重新開局。

| 狀態 | 範圍 |
|---|---|
| 前端版本 | 6.3.3（正式版本以 Pages 最新成功建置及站上資源比對為準），[前版基準 b8bb89a](https://github.com/zloojesse/moonbud-watch/commit/b8bb89a9659852e5bf51516a6968d13a050db5ed)。兩章 12 關、36 波、最多 36 星、8 種敵人、3 種可升級植物、2 種工具、18 封信、3 段動畫共 9 鏡、5 首音樂。後續純文件提交不改遊戲版號。 |
| 已完成的外觀修正 | 守夜少女五種姿勢共用新版臉。6.3.1：守燈人三鏡重繪、桌面升級浮卡；6.3.2 固定桌面任務列最小高度；6.3.3 手機升級不重排戰場，直向底卡、短橫屏側卡，見第 6 節。 |
| 未開放 | 第三章為地圖迷霧；第 13 關不能玩、不能計分。沒有已核定的新劇情、關卡或交付期限。 |
| 交接邊界 | 本文件供接手，不表示已把 repo、Cloudflare、網域或玩家資料移交。只讀盤點不需正式寫入權；沒有具體指派時不要自行開發候選項目。 |

**歷史定位**：`0d20453` 十二關與霧海 → `dd1a557` 九鏡演出 → `07a318c` 手機音樂 → `b8bb89a` 女主重繪。查歷史用 `git show --stat <SHA>`，不要切回舊版覆蓋新工作。GitHub 的 main 是發版來源，Pages 建置與 Worker 部署各有自己的狀態。

## 2. 先建立可重現的基準

在現有 checkout 根目錄執行。靜態 HTML/CSS/JS，沒有打包步驟、npm start 或必需的 .env。以下以 macOS/Linux shell 為例。裝好 Node.js（22.13+，需 node:sqlite，交接時使用 26.5.0）、Google Chrome 穩定版、Python 3。Playwright 僅供測試，Chrome 測試指定 `channel:'chrome'`，單裝 Chromium 不等價。

```sh
git status -sb
git log -3 --oneline
node -v
node backend/test.mjs
# 僅在本機缺少測試相依時安裝
npm install --no-save --package-lock=false playwright-core@1.66.0
node node_modules/playwright-core/cli.js install webkit
node tests/cinema.cjs
node tests/phone.cjs
```

手動試玩與音訊測試請使用 HTTP；固定使用相同 host 和 port 才能讀同一份測試存檔。只在本機監聽，勿公開 repo 根目錄。

```sh
# 終端 A，測完 Ctrl+C
python3 -m http.server 43219 --bind 127.0.0.1
```

```sh
# 終端 B，仍在專案根目錄
node tests/audio.cjs http://127.0.0.1:43219/
```

**第一次人工走查**：以新瀏覽器情境打開 http://127.0.0.1:43219/ → 有聲開始或靜音繼續 → 看完或跳過序幕 → 訪客 → 一鍵布陣 → 點鈴蘭升級 → 入夜 → 開圖鑑確認暫停 → 完成第一關 → 重載看能否續第二關。不要在玩家日常瀏覽器中清除資料。正式排行榜限制來源，本機讀榜受 CORS 限制不代表戰鬥壞了；用記憶體測試查驗分，不要為了本機測試放寬正式來源。

| 測試 | 成功判準與限制 |
|---|---|
| [backend/test.mjs](backend/test.mjs) | 匯入 chapter2-test.mjs，以記憶體 SQLite 重播 12 關、檢查越關、排序、重打、遷移與第 13 關拒絕；第二章含操作時間偏移和漏船。不是正式 D1 寫入測試。 |
| [tests/cinema.cjs](tests/cinema.cjs) | 3 段各 73 個時間點、字幕、縮放、播放控制及單次回呼。初始靜音，再測切換；不會判斷五官是否好看。 |
| [tests/phone.cjs](tests/phone.cjs) | 訪客觸控、step 快進、12 關全三心、18/18 信、故事重播、六關舊檔續第七關、四種視窗升級介面（手機底卡、桌面浮卡且戰場位置尺寸不變）。結尾找 `12 stages OK`，不把某次總分當固定斷言。傳正式網址才比對 JS/CSS 和讀榜。可設 `SHOTS` 指向已存在的 repo 外資料夾。 |
| [tests/audio.cjs](tests/audio.cjs) | 同源 HTTP(S)；Chrome 與 WebKit 各自輸出 passed。檢查五首 MP3、靜音記憶、觸控和接回配樂；不代表每種手機實機均已驗。 |

交接當日重跑：本機後端、動畫、手機流程及正式站雙引擎音訊皆通過。**快進能通關不代表難度合理**：改平衡要再用 1× 手動觸控，特別看第 3、6、12 關與新章入口；記錄操作時間、剩餘愛心和卡住的原因。舊玩家曾反映第三關太難，不以高手極限操作作唯一解。

## 3. 產品約定與程式入口

- **玩家不換網址，更新後接著玩。** 分享固定入口，不加查詢參數。未解鎖和未發布要能分辨：前者可看關卡提示，後者留在霧中；不可把測試關塞進正式關卡陣列。
- **操作優先。** 三排 × 六格；手機可單點選卡、布陣、查看與升級。升級卡暫停且不遮戰場，每級造型要可識別。圖鑑同步更新傷害、射速、防禦、暴擊與對策。音樂音效預設開，尊重手動靜音。
- **排名先看連續過關，再看速殺。** 星數、信件和榜分是不同成果。不強迫登入，不因斷線、訪客或驗分落後鎖回已玩的關卡。

| 想改什麼 | 從哪裡追 |
|---|---|
| 啟動、返回、結算 | [index.html](index.html) 用普通 script 依序載入，共用全域。先 levels → chapter2 → engine，其他 UI 在 game 前就緒。 [game.js](game.js) 最後 reset(unlocked())，再由 [library.js](library.js) 分流首次序幕、舊檔幕間、輸入暱稱或訪客。finish(win,review) 只在首次勝利寫入與排隊；過場回來用 review，不能重送。 |
| 戰鬥、卡片、圖鑑 | [engine.js](engine.js) 的 cards、foes、Night.act/step/clear；game.js 負責輸入與畫面，upgrade.js/css 是升級卡，library.js 是圖鑑。art.js、world.css、sea-art.js、sea.css、style.css 管戰場與角色表現。 |
| 地圖、過場、信件 | [atlas.js](atlas.js) 與 atlas-art.js 每頁六站加出口；[journey.js](journey.js) 管停船、收信、故事簿、過場完成標記。視覺和聲音詳見第 6 節。 |
| 上榜與回放 | library.js 的 recordNight → sync → [backend/worker.mjs](backend/worker.mjs) 的 replay → D1。兩端共用戰鬥模擬，Worker 不依賴 DOM。 |

## 4. 存檔、回放與線上診斷

存檔以瀏覽器來源及使用者環境為界；Telegram 內建瀏覽器、Safari、不同裝置不保證共用。不是雲端帳號；同名不等於同一人。先查入口與瀏覽器，不要用清快取、刪存檔或手改正式榜「修復」。

| localStorage 鍵 | 意義與不可破壞的行為 |
|---|---|
| `moonbud-campaign-v1` | 每關最佳 0–3 星陣列，第一個 0 決定下一關，全通停在末關。結算合併其他分頁較高值並保留舊分頁不認識的尾段。 |
| `moonbud-id`、`night4-name` | 前者是本機隨機識別，不是登入憑證；後者為 JSON 暱稱，空字串代表訪客。不要貼識別碼或要求玩家傳完整儲存內容。 |
| `night4-me`、`night4-queue` | 已驗分摘要、按人類關號保存的待送最佳局。先送最小關號，開榜可重試；改名不等於開新帳號。 |
| `night4-mail-6` 至 `night4-mail-11` | **零起算**關卡索引。每波一 bit，通關才以 OR 累積，重打只能補信。漏怪看突破當下的停船排，失信不另外扣心。 |
| `night4-seen-opening/crossing/ending` | 指三個鍵，分別以 opening、crossing、ending 結尾。首次、過 6、過 12 觸發；故事簿仍可重播。 |
| `moonbud-muted` | 值 1 代表玩家選擇靜音；自動播放遭攔不是靜音偏好。 |

**回放契約**：內部 level 從 0 起，API stage 從 1 起。每秒 20 tick。起始 board 為逐排 18 格，空格 0，植物為 `type * 3 + lv`；開戰後 log 為 `[tick, action, slot]`，動作 0/1/2 種鈴蘭/霜花/岩莓，3 星落、4 移植、5 升級。現限 256 筆、4800 tick、請求 8192 bytes。新增關卡不要超過回放上限；不要把隨機、畫面幀率或真實時鐘帶進模擬。現有請求沒有規則版號，改舊數值前要有舊頁籤及離線佇列的相容方案。

每殺一隻 `100 + max(0, 400 − 存活 tick)`；通關另加 `max(0, 600 − 最後出怪後 tick)`。每關取高分，同分取短時間。總榜按最高連續關號降序、最佳分總和降序、總 tick 升序。舊表 best 與新表 campaign 不混算，資料結構見 [schema.sql](backend/schema.sql)。

**API**：`GET /campaign` 回前十名（name/stage/score/ticks），`POST /campaign?stage=N` 由正式遊戲送 name/id/board/log，成功回 me、score、updated；`/ranks?stage=N` 為舊版。只用 GET 檢查正式服務，不把榜單內容放進交接紀錄。

| 現象 | 先查什麼 |
|---|---|
| 409 待補關 | 看 next，較早一關未驗證；補玩缺關或重試佇列，不要改本機星數。 |
| 413 / 422 | 請求格式或大小不合／重播無法驗證。現有前端會移除該筆並提示重玩；先比對兩端關卡與引擎版本。 |
| 400 / 403 / 404 | 依序查暱稱與識別格式、方法與來源、路徑與已發布關號。GET 總榜成功不代表 POST 流程已驗。 |
| 429、逾時、斷線 | 限流設定每 IP 60 秒 12 次。延後再開總榜；保留佇列，不連續重送。 |

## 5. 如果接到「新增第 13 關」任務

以下是開發清單，不是已上線內容。先明確決定是一關先行或整章發布，避免介面把未完成關卡當成可玩。

1. 在 [chapter2.js](chapter2.js) 找紙船灣當範本。新檔用 `globalThis.moonLevels.push(...)` 追加，勿覆蓋或重排。index.html 與 backend/worker.mjs 都在 chapter2 **之後、engine 之前**載入。搜尋測試中直接載入舊章節的地方。
2. 定義 name、icon、三排 preview、money、brief、intro、ending、tips、waves，以及選配的 frostSlots、wind、ships。每波出怪格式 `[開戰起算秒數, 排, 敵人種類]`，排 0/1/2 為上中下，時間跨波遞增，不是波內倒數。例：`[32,1,0]` 代表第 32 秒中排夜行屍。preview 用美術編號（敵人種類 + 6），不是敵人種類。frostSlots 是一鍵布陣格號，注意月露是否足夠。
3. 新敵人要同步檢查 engine.js 的 foes 與特殊判定、game.js 的 bossLane 和 preview、art 圖號、library 圖鑑、提示、平衡與回放。不要只改圖。**目前 ships 同時控制停船、海景、音樂、收信**；第三章若用新場景，應獨立指定場景，不要為了海景傳空陣列。霧海信件固定從索引 6 對應 18 封，擴充需另定範圍。
4. 補 atlas.js 的 chapterName、地圖底圖和出口、關卡短文、手機版提示。檢查 game.js 的 finish、journey.js 的 journalHome、library.js 的啟動補播。保留原本第 12 關終幕與已讀鍵，另做新章入口，避免舊玩家卡在片尾。
5. 擴充 backend/test.mjs、backend/chapter2-test.mjs 或新增章節測試。第 13 關原本必須 404；發布時換成「未過 12 拒絕、已過 12 可驗、首個未發布關仍拒絕」。測無漏怪、失敗、重打、合法不同時間策略。不要只刪掉邊界斷言。
6. 擴充 tests/phone.cjs 的關數、每關策略、末關按鈕、星數、迷霧數、重載與鎖定站數；保留六關舊檔案例，再加十二關舊檔續 13、原有星數和信件仍在、未通第 12 關不能跳關。用獨立測試情境，別操作真人存檔。
7. 同步 README 攻略、手冊和資源版本；先確認舊版可用，再按第 7 節發布。**現行 campaign 並沒有第 12 關上限，單純加關不需重跑資料庫遷移。**

## 6. 美術與聲音怎麼接

### 守燈人重繪驗收（6.3.1）

在 [film-cast.js](film-cast.js) 找 `head(q,pose)`：非守燈人走 `heroine`；守燈人走另一套臉並左右鏡像。參照女主的輪廓與眼睛局部座標，不要直接複製她的臉。保留兩人的服色、輪廓和各自辨識度。先改臉，避免順帶挪動身體或手心錨點。

| 片段與整段秒數 | 要看的畫面 |
|---|---|
| opening 4 / 7 / 15 秒 | 女主走路、俯身護火、抬頭舉圖。確認深藍兜帽、橘紅圍巾、眉眼與鼻尖。 |
| crossing 4 / 15 秒 | 女主伸手接信、海邊回望。15 秒守燈人伸手示警，兩人同框。 |
| ending 3 / 9 秒 | 守燈人從伸手到望向船隊，對照前幕的臉、視線與兩人比例。 |

在獨立本機測試頁可於關閉其他對話框後用瀏覽器 console 執行 `playFilm('crossing',()=>{})`，暫停拖曳；不必偽造通關資料。改前改後各留全景與臉部特寫，逐一看眨眼、轉場、鏡像和手中道具，另看手機實際大小。通過縮放測試不代表臉自然。只改角色時更新 index.html 的 film-cast.js 資源版本，不動 Worker。

### 演出與配樂來源

- film-world.js：村莊、王城、海霧、黎明，每景 sky / far / near 三層。film-cast.js：主角與守燈人共用五種姿勢，filmCast.anchor(who,pose) 為局部手心座標。鈴蘭、星環后、燈船和潮獸使用原遊戲 art()，改圖記得一起比對。
- film-direction.js：每鏡一次建立 SVG，seek(t) 接收鏡內秒數，操控攝影機、道具、粒子與關節。camera 的視差深度按層分開；轉場時間正規化必須限制在 0 到 1，否則星圖與光暈會在鏡頭結束前持續放大。
- cinema.js / cinema.css：playFilm(key, done) 管唯一播放器。三段各三鏡，每鏡 6 秒。視窗隱藏時暫停；重播、跳過、Esc、結束必須只結算一次。開聲時以原生音訊時間為準，靜音時改用畫面時鐘。
- film-audio.js：filmScore(ctx,key,index,startAt,offset) 使用 Web Audio 合成，回傳停止函式。時長變更須同步導演時間軸、配樂與播放器。不必上傳外部音樂。
- tests/cinema.cjs：可傳入正式網址，檢查開聲、暫停、重播、橫豎尺寸、連續拖曳及鏡頭縮放上限。發版後再跑 tests/phone.cjs 驗收主線。


### 手機播放

- 入口維持 https://zloojesse.github.io/moonbud-watch/ ，只在修改過的資源更新版本參數。sound.js 共用一個原生 audio 播放器；布陣和戰鬥循環播放村莊或霧海，同章不重頭，動畫切換音軌。音效用 Web Audio 疊加。音樂與音效預設開，只有玩家靜音才記 moonbud-muted=1，與星數、信件、暱稱無關。
- 若手機拒絕自動播放，故事停在原處，提供「點一下，有聲開始」及「靜音繼續」。play() 必須在手勢中直接呼叫，不可等待其他非同步工作；受阻不代表玩家選了靜音。切到背景會暫停。
- 重新製作：從專案根目錄執行 node tests/render-audio.cjs（Chrome、playwright-core、FFmpeg，讀 film-audio.js）與 python3 tests/compose-bgm.py（NumPy、FFmpeg）。將 audio/ 五首 MP3 一起提交。
- 安裝 WebKit：node node_modules/playwright-core/cli.js install webkit。執行 node tests/audio.cjs https://zloojesse.github.io/moonbud-watch/ 或傳同源測試網站根網址。Chrome、WebKit 均為桌面模擬手機觸控，核對音檔、解碼波形、播放時鐘、布陣音效、靜音及重載、原速序幕接回配樂；Chrome 另量測媒體輸出波形。phone 預設靜音，cinema 另測聲音切換。
- 實機另驗：iPhone Safari、Android Chrome、Telegram 內建瀏覽器，確認首次開啟或點一次聽見、三聲鈴與配樂、切背景再回來、靜音重開。桌面測試不能證明實機喇叭出聲。

**重要**：film-audio.js 是製作來源，正式播放器讀 audio/ 內的 MP3。只改合成程式不會改到玩家聽見的音樂。換音檔後，同步遞增 sound.js 的 MP3 查詢版本和 index.html 的 sound.js 版本，核對實際變更的音檔再提交。

## 7. 發布、驗收與回復

1. 確認 origin 為 zloojesse/moonbud-watch，保留其他工作。只用已獲授權的 GitHub、Cloudflare 登入；憑證不進 repo。先跑本機測試。
2. 後端是獨立的 Cloudflare Worker moonbud-ranks，D1 綁定 DB，另有 SUBMIT 限流。Git push 不會更新 Worker。現有正式 D1 已移除六關上限並保留舊表，**絕不可重跑 expand-campaign.sql**。schema.sql 供新資料庫使用。不要清空正式資料。只改前端不需重部署 Worker。
3. 改動模擬或關卡後，確保舊前端相容，再於 backend/ 使用已授權的 Wrangler 執行 wrangler deploy。GET https://moonbud-ranks.zloojesse.workers.dev/campaign 是公開前十；POST /campaign?stage=N 由遊戲送回放。/ranks 是舊版兼容端點。
4. 遞增 index.html 引用的 CSS/JS 版本，推送 main 至既有 GitHub Pages。唯一對外入口 https://zloojesse.github.io/moonbud-watch/ ，不在分享網址加版本號。確認 Pages 建置的 SHA，再跑上述線上測試；若仍是舊快取，等首頁同步後重驗。
5. 出錯時用 git revert 回復指定更新，先確認新舊用戶端與已開放關卡的相容性。必要時另從 Cloudflare 版本紀錄回復相容 Worker；勿回滾玩家資料。靜態頁面回復不會自動回復 Worker。

### 唯讀查核指令

需要有 GitHub CLI 的讀取權限。Pages 現由 main 的根目錄建置。先確認本機 checkout 與預期發布內容一致；建置完成不等於所有快取已更新。

```sh
git diff --check
git rev-parse HEAD
git ls-remote https://github.com/zloojesse/moonbud-watch.git refs/heads/main
gh api repos/zloojesse/moonbud-watch/pages/builds/latest --jq '[.status,.commit]'
curl -fsS -o /dev/null -w '%{http_code}\n' https://moonbud-ranks.zloojesse.workers.dev/campaign
SITE=https://zloojesse.github.io/moonbud-watch/
node tests/cinema.cjs "$SITE"
node tests/phone.cjs "$SITE"
node tests/audio.cjs "$SITE"
```

- 文件更新：核對 GitHub 文件、相對連結、正式入口和版本；不改資源版本，不部署 Worker。
- 前端更新：確認建置 SHA 與目標一致、手機測試抓到的腳本和樣式與本機一致、必要互動成功；若視覺有變，附正式站截圖。若抓到舊檔，分別檢查首頁資源引用和 CDN，別另發新網址。
- 後端更新：另記錄原 Worker 版本、新版本、相容性和回復條件。只有後端發布權限不足時，交給有權者部署，不要改用其他帳戶。寫入驗收用隔離測試資料庫，正式榜只讀。若前後端不同步，先停止發布不相容的下一步，別以清資料補救。

### 每次交班留這些結果

```text
日期／遊戲版本／分支與 commit：
這次改了什麼，刻意沒動什麼：
本機測試、正式站 SHA、裝置或模擬器、可重現步驟：
Worker 是否變更、D1 是否變更、可回復版本：
未驗項目、已知限制、下一步與需要誰處理：
```
