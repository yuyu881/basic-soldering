# 基礎焊接講義 V1.3.1

[開啟教材](https://yuyu881.github.io/basic-soldering/) · [使用說明](https://yuyu881.github.io/basic-soldering/使用說明.html) · [動畫版離線教材 ZIP](https://yuyu881.github.io/basic-soldering/downloads/basic-soldering-v1.3.1.zip)

59 頁教材、47 張圖片；P11 新增焊錫流動動畫。六節課主線為基礎焊接練習，DIP／SMD 為延伸單元。

## P11 動畫

先移開焊錫，烙鐵保持接觸；觀察焊錫沿焊盤與接腳鋪展，充分潤濕後才退烙鐵。正常／流動較慢兩種情境可播放、暫停、重播、慢播、拖曳進度及切回原圖。2～3 秒是示範時間，持續不流動應停止並排查，不能一直延長加熱。

src/p11-animation.js 與 src/p11-animation.css 是動畫維護來源。修改後執行 node tools/build-p11.mjs，會內嵌到 site/index.html，更新教材 JSON、說明與 V1.3.1 離線 ZIP；無新增套件。src/p11-release.json 保留固定發行時間；新的發行必須明確更新版本與紀錄。

執行 node tools/check-p11.mjs 可檢查退焊錫／退烙鐵時序、較慢情境的條件判斷、專案格式、其餘頁僅有指定用語替換，47素材不變，以及離線 ZIP 校驗碼。維護環境已驗證 Node.js 24.15.0、Windows x64；瀏覽器操作與離線封裝另行實測。

動畫類型由 media.animation 保存，不依賴固定頁碼；專案匯入、複製、排序及完整 ZIP 匯出會保留，換頁或切到原圖時停止播放。全部動畫與樣式均在 HTML 中，不依賴 CDN。動畫是流程示意，非流體或溫度實測模擬。

## 發布來源

- 公開檔案位於 site/；site/index.html 是網站入口。
- 此 repo 保存已完成的教材發布副本；不包含原始 PPT、維護紀錄或驗證截圖。
- 不在 Actions 重建教材圖片；所有公開圖片已包含在 site/。
- main 推送或手動執行 Pages workflow，複製 site/ 成為 _site/ 並部署。
- Pages Source 必須為 GitHub Actions。

## 版本與時間

- 教材版本：1.3.1；教材建置：2026-12-09 06:46 Asia/Taipei。
- 引擎版本：1.3.1-soldering；引擎發行：2026-12-09 06:46 Asia/Taipei。
- 網站部署時間由 Actions 建置時鐘寫入兩個 HTML 的 __PAGES_BUILD_TIME__、__PAGES_BUILD_DATETIME__、__PAGES_BUILD_YEAR__，各標記每頁須恰好一次。日期在相同發布中固定。
- deployment.json 記錄相同建置時間、來源 SHA、Actions run 與教材版本。未經 CI 的檔案含時間標記，僅供建置；本機預覽應顯示「程式部署時間：未部署」。
- V1.3.1 離線 ZIP 含 P11 動畫與書籍來源說明，校驗碼見 src/p11-release.json；它保留離線發行資訊，不代表網站部署時間。
- 先前 V1.2.1 ZIP 保留於原網址，SHA-256：d928a29d62bc57e5d313318cbccdaa4f9c5403896ed33b3b0928e315b6e8bc93。

## 編輯與下載

線上編輯只保存於目前瀏覽器，不會更新公開網站。動畫版 ZIP 下載不包含個人修改；要匯出修改版本，先補齊解壓後的圖片，再匯出完整教材 ZIP。網站下載／說明連結在重新匯出的教材中移除，避免離線相對路徑失效。

## 驗收與回復

驗收首頁、59 頁圖片、縮放、目錄、草稿、說明頁、離線 ZIP、手機排版及頁尾；確認 Actions SHA 與 deployment.json 一致。教學入口在教材正式站驗收後另行更新。回復既有發布使用經核准的 revert 提交；初次發布有問題可先停用本 repo 的 Pages。

© 2026 yucs. 版權所有。

本教材供教學練習使用。焊接須在教師指導下操作，依現場設備、材料與安全規範執行；示意圖不作實體尺寸或正式檢定合格的依據。
