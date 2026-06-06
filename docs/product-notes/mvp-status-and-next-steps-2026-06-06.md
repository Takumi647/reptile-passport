# MVP Status And Next Steps

Date: 2026-06-06

## 目前已完成

- 個體首頁：支援一隻到多隻個體，不再假設一定有 4-15 隻。
- 個體管理：可以新增、修改、刪除 profile，也支援 CSV/Excel 文字格式匯入。
- 全域紀錄：可以從 `紀錄` 頁新增餵食、體重、體長、排泄、蛻皮、清潔換水、健康觀察。
- 紀錄 UX：改成點哪個紀錄類型就展開哪個表單；儲存後會清空表單，方便連續新增下一筆。
- 餌料選單：可以建立自訂餌料，餵食紀錄可用多筆餌料，例如 `1 隻 跳跳 + 2 隻 微毛乳鼠`。
- 時間軸：個體頁會顯示紀錄，支援分類篩選、編輯、刪除、去除重複紀錄。
- 體重趨勢：體重分類有基本趨勢圖。
- 蛻皮紀錄：支援階段，例如矇眼與完整蛻皮。
- 導航：主要頁面與選單已補返回路徑，底部導航以 `個體 / 紀錄 / 日曆 / 更多` 為主。
- 圖片與附件：個體照片可上傳；Files tab 可上傳、分類、備註、顯示、刪除附件。
- 基因資料：可以新增自身基因、父系基因、母系基因，並與 summary 連動。
- 基因記錄欄位：新增自身基因時可記錄基因類型、遺傳模式、證據來源；基因摘要支援中英顯示。
- 基因機率預覽：已新增 MVP calculator，支援父系/母系假設、recessive/dominant/incomplete dominant 的簡化子代機率表。
- Trait library MVP：已建立第一批球蟒與 Hognose trait catalog，球蟒支援中英顯示與風險標籤。
- 基因風險警告：個體頁 calculator 選到有風險 trait 時，已用紅色警告顯示搖頭、畸形或超級體死亡等風險。
- 父母 profile 連動 calculator：個體設定父系/母系後，calculator 會自動讀取父母 profile 的 `visible` 與 `het` genes，使用者仍可手動補充假設。
- 繁殖資料：已有基本 breeding event 表單與事件列表，可新增配對、產卵/生產、孵化、首次餵食、備註。
- 分享頁：已有 share preview 的本地 profile 串接基礎。

## 尚未完成或仍太薄的部分

- Trait library 還沒有正式管理頁，也還沒有完整物種 trait database。
- 基因中文/英文對照目前只建立第一批球蟒 MVP 資料，尚未完整收錄。
- 基因健康風險警告已有 calculator 區塊 MVP，但尚未擴展到繁殖專案、分享頁與 profile summary。
- 基因記錄已有「het + 顯性/不完全顯性」的不合理組合警告，但尚未做完整資料品質檢查流程。
- possible het 的機率傳遞尚未參與計算。
- combo morph name mapping 尚未建立，例如特定基因組合對應商業 morph 名稱。
- 父母 profile 只先自動帶入 `visible` 與 `het`；`possible het` 尚未自動參與計算。
- 繁殖功能仍偏事件紀錄，還不是完整 breeding project workflow。
- Calendar 還沒有完整讀取真實 care/log/breeding data。
- 分享權限還不夠細，尚未完成 timeline/genetics/files 的獨立公開控制與 QR/copy URL。
- 附件尚未連到特定紀錄、基因證據或繁殖事件。
- 尚未進入 Supabase/Auth/RLS/Storage 的正式資料庫階段，目前仍是 local-first demo。

## 建議下一步順序

1. 擴充 trait library：把 PythonForbid 與 MorphMarket/Morphpedia 查到的 trait 逐步補成正式資料。
2. possible het 機率：讓 possible het 可以用百分比進入 calculator，而不是現在先跳過。
3. 風險警告擴展：在繁殖配對區、profile summary、分享頁都顯示紅色警告。
4. 分享範圍控制：讓使用者選擇公開護照、時間軸摘要、基因摘要、附件，並補 QR / copy URL。
5. Calendar 實資料化：讓餵食、體重、蛻皮、排泄、繁殖事件出現在日曆。
6. 附件證據連結：讓照片、購買證明、獸醫文件、基因證明可以連到特定 gene、log 或 breeding event。
7. Supabase readiness：整理 schema contract，確認 animals/logs/genes/breeding/files/feed presets 可以搬到資料庫。

## 基因顯示規則

- 有中文對照時：顯示 `中文 / English`。
- 無中文對照時：只顯示 English，不要硬翻。
- 任何畸形、神經性搖頭、超級體死亡等風險，都要用紅字警告。
- 風險來源要可以追溯 reference，第一批參考 `https://pythonforbid.com/gene/` 與 MorphMarket/Morphpedia。
- 基因記錄必須保留遺傳模式：隱性、顯性、不完全顯性。
- 普通外觀帶一份隱性基因可記為 `het + 隱性`。
- 若使用者把 `het` 或 `possible het` 搭配顯性/不完全顯性，UI 要提示通常不合理，請再次確認。
