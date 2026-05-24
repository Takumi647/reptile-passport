# Snake / Reptile Smart Husbandry App — AI Handoff Specification v0.2

> 本文件用於讓其他 AI、開發工具、Claude / Codex / Copilot 或未來開發者快速理解本專案的完整目標、產品定位、功能模組、技術環境與開發優先順序。  
> 目前專案仍處於產品規劃與 MVP 設計階段，第一版建議以 Web / PWA 為主，不急著做原生 App。

---

## 0. 專案暫定名稱

可用暫名：

- SnakeLog
- Reptile Passport
- Snake Passport
- Reptile Care Log
- 個體護照
- 爬蟲生命履歷系統

目前最推薦對外概念名稱：

> **Reptile Passport / 個體護照**

因為本產品不只是紀錄 App，而是讓一隻蛇或爬蟲的資料可以被紀錄、理解、分享、交接與延續。

---

## 1. 專案一句話定位

一款以蛇類為第一版主軸的智慧飼養紀錄系統，支援個人飼主、店家與小型繁殖戶記錄個體資料、餵食、體重、排泄、蛻皮、清潔、健康、成本、位置、血統、基因、販售與 QR Code 個體資料轉移。

更精準地說：

> 這不是普通的寵物紀錄 App，而是一套讓蛇類／爬蟲個體擁有「生命履歷」的系統。  
> 從入手、飼養、餵食、健康、成本、繁殖、販售到轉移，每一隻個體都可以有可追溯、可交接、可延續的完整資料。

---

## 2. 核心產品目標

### 2.1 對一般個人飼主

目標是降低日常紀錄成本，讓飼主能持續記錄，而不是用幾天就放棄。

需求包括：

- 快速建立每隻蛇的個體資料
- 記錄體重、體長、餵食、排泄、尿酸、蛻皮、清潔、換水、健康觀察
- 查看體重趨勢、餵食週期、排泄週期、蛻皮週期
- 知道今天該餵誰、換水、量體重、清潔或觀察
- 粗略估算養蛇成本
- 未來可用一句話或語音輸入快速記錄
- 看獸醫或詢問店家時，可以匯出狀態摘要

### 2.2 對新手飼主

目標是降低新手焦慮，讓新手知道「今天該看什麼」、「什麼狀況需要注意」、「看獸醫前該準備什麼」。

需求包括：

- 新蛇入手 checklist
- 30 天新手引導
- 動態 daily check-in
- 籠子大小檢查
- 躲避屋尺寸與數量檢查
- 熱區 / 冷區 / 濕度 / 溫控器 / 探頭位置 checklist
- 蛻皮期模式
- 拒食觀察模式
- 看獸醫前摘要
- 店家售後分享資料

注意：App 不做醫療診斷，只做紀錄、提醒、摘要與資料整理。

### 2.3 對店家

目標是讓店家更容易管理個體、降低售後溝通成本、提升買家安心感。

店家需求包括：

- 管理大量蛇或爬蟲個體
- 快速記錄「有沒有吃」、「吃幾份」、「拒食」、「跳過」、「吐食」、「改給別隻吃」
- 不強迫每次記錄精準重量
- 支援餌料成本池，而不是每筆精準記帳
- 支援店家自定義位置：店內、Rack、籠位、倉庫、醫院、展場、寄養
- 快速找到某隻蛇在哪裡
- 快速找到餌料、墊材、設備、耗材放在哪裡
- 產生販售卡、QR 籠卡、個體護照
- 賣出時透過 QR Code 將個體公開資料轉移給買家
- 店家端標示已售出
- 設定售後支援期 / 保固觀察期
- 店家保留售出摘要，但成本與內部資料不外流

### 2.4 對小型繁殖戶

目標是支援血統、繁殖、子代、基因與販售資料管理。

需求包括：

- 父母關聯
- 子代關聯
- 同窩 clutch
- 家族樹
- 配對紀錄
- 產蛋 / 孵化 / 出殼紀錄
- visible / het / possible het 管理
- Morph 中英對照
- 基因 evidence chain
- 子代表現反推父母可能隱藏基因
- 販售卡
- 個體轉移
- 售出紀錄
- 成本與利潤初步估算

### 2.5 對買家

目標是買家買到蛇後，不是從零開始摸索，而是可以接收完整的照護履歷。

買家需求包括：

- 掃 QR Code 接收個體資料
- 查看轉移前最後餵食
- 查看近期體重、蛻皮、排泄、健康摘要
- 查看 Morph / 基因 / 父母資訊，若店家願意公開
- 查看店家照護備註
- 接手後繼續記錄
- 售後期內可選擇分享狀態給店家

---

## 3. 核心差異化

### 3.1 不是繁中版 MorphMarket

本產品第一階段不做 marketplace，不做活體交易金流，不做完整社群。

差異點在：

- 懶人紀錄
- 成本池
- 位置管理
- 新手引導
- 個體護照
- QR Code 資料轉移
- 店家售後交接
- 資料權限保護
- 基因 evidence chain

### 3.2 不是普通寵物紀錄 App

普通寵物紀錄 App 通常記體重、餵食、照片、疫苗、提醒。

本產品針對蛇類／爬蟲情境：

- 拒食
- 吐食
- 活餌 / 冷凍退冰
- 餌料尺寸 / 份數 / 未秤重
- 排泄與尿酸
- 排便後體重變化
- 蛻皮、蒙眼、退藍、卡眼帽
- 熱區 / 冷區
- 躲避屋
- 籠子與體長適配
- 自繁餌料
- 店家成本池
- Rack / 籠位
- 醫院寄放
- 血統 / Morph / 基因
- QR Code 個體轉移

### 3.3 成本模組不是普通記帳

成本模組不應該要求使用者每天手動記帳，而應該設計成：

> 成本規則 + 餌料成本池 + 消耗估算 + 餵食狀態連動 + 月結報表

重點：

- 一般玩家可以精準記錄食物重量與價格
- 店家可以只記餌料成本池總額與本月消耗百分比
- 店家可以用份數估算，不必每次秤重量
- 拒食丟棄才算損耗
- 拒食後被其他蛇吃掉則成本轉移
- 電費可用瓦數、使用時間與 duty cycle 估算
- 醫療費、寄養費、運輸費可記入成本
- 人工、店租、完整會計先不做，未來店家版再加

### 3.4 QR Code 個體護照是核心 B2B2C 差異化

場景：

1. 店家建立蛇隻資料
2. 消費者購買蛇
3. 店家在 App 點「出售 / 轉移」
4. 產生一次性 QR Code
5. 買家下載 App 或打開 Web
6. 買家掃碼
7. 預覽資料
8. 確認接收
9. 系統建立買家副本
10. 店家端標示已售出
11. 店家保留售出摘要與售後期限

這可以讓店家成為 App 的導流入口。

### 3.5 位置管理是店家 / 繁殖戶關鍵功能

店家不只要知道「有沒有這隻蛇」，還要知道：

- 牠在哪個 Rack
- 哪一層
- 哪一格
- 是否在醫院
- 是否在展場
- 是否寄養中
- 哪批餌料在倉庫哪裡
- 哪個設備在哪裡
- 哪些東西已售出或轉移中

因此需要一個 Location & Inventory Placement 模組。

---

## 4. 優先使用者族群

### 第一優先

- 個人蛇類飼主
- 新手球蟒 / 玉米蛇 / 王蛇飼主
- 多蛇玩家
- 小型店家
- 小型繁殖戶

### 第二優先

- 守宮 / 蜥蜴飼主
- 龜類飼主
- 兩棲飼主
- 蜘蛛 / 節肢類飼主
- 大型店家

第一版應以蛇類為主，不要一開始支援所有爬蟲。

---

## 5. 功能模組總覽

### 模組 A：個體管理 Animal Profile

功能：

- 新增個體
- 名字
- 編號
- 物種
- 中文名
- 英文名
- 學名
- 性別
- 出生日
- 入手日
- 來源
- 購買價格
- 目前狀態：飼養中、出售中、已售出、轉移中、醫院中、寄養中、展場中、死亡
- 主照片
- 成長照片
- 個性備註
- 攻擊性 / 膽小 / 穩定進食等標籤
- 目前位置
- 目前餵食偏好
- 是否可販售

### 模組 B：日常飼養紀錄 Husbandry Logs

#### B1. 體重紀錄

欄位：

- animal_id
- date
- weight_g
- condition：empty_stomach、after_feeding、after_defecation、shed_phase、unknown
- note

用途：

- 體重曲線
- 入手至今增重
- 排便前後體重差
- 健康觀察
- 餵食比例估算

#### B2. 體長紀錄

欄位：

- animal_id
- date
- length_cm
- measurement_method：estimated、measured、photo_estimated
- note

用途：

- 籠子大小適配
- 躲避屋尺寸
- 成長趨勢
- 食物尺寸參考

#### B3. 餵食紀錄

欄位：

- animal_id
- date
- feeder_type
- feeder_size
- feeder_count
- feeder_portion
- feeder_weight_g optional
- feeder_form：frozen_thawed、live、unknown
- result：success、refused、regurgitated、skipped、eaten_by_other、wasted
- precision：exact_weight、size_based、portion_based、count_only、estimated、unknown
- source：user_observed、staff_recorded、seller_reported、imported
- note

店家模式重點：

- 可只記「吃 1 份」
- 可只記「拒食」
- 可不填重量
- 可用批次餵食
- 可連動餌料成本池
- 可記售前最後餵食

#### B4. 排泄紀錄

欄位：

- animal_id
- date
- feces_amount：small、medium、large
- urine：yes、no、uncertain
- urate：yes、no、uncertain
- condition：normal、watery、abnormal_color、abnormal_smell
- photo optional
- triggered_cleaning
- note

用途：

- 排便週期
- 餵食後消化週期
- 體重變化解讀
- 清潔提醒
- 健康觀察

#### B5. 蛻皮紀錄

欄位：

- animal_id
- blue_phase_start
- clear_phase_date
- shed_date
- complete_shed boolean
- retained_eye_caps boolean
- photo optional
- note

用途：

- 蛻皮週期
- 濕度提醒
- 蛻皮不全觀察
- 新手引導

#### B6. 清潔 / 換水紀錄

欄位：

- animal_id or enclosure_id
- date
- cleaning_type：water_change、spot_cleaning、deep_cleaning、substrate_change
- supplies_used optional
- note

用途：

- 換水提醒
- 清潔週期
- 耗材成本
- 店家批次清潔

#### B7. 健康觀察紀錄

欄位：

- animal_id
- date
- observation_type：refused_food、breathing_sound、bubbles、wound、mites、soft_stool、stuck_shed、activity_low、other
- severity
- photos
- note
- follow_up_needed

用途：

- 獸醫摘要
- 售後支援
- 復原追蹤

### 模組 C：懶人紀錄 Lazy Input

第一版先做文字輸入，不做 Web 自製語音。

核心流程：

1. 使用者輸入一句話
2. 系統解析
3. 顯示欄位預覽
4. 使用者修正
5. 使用者確認
6. 寫入對應紀錄表

範例：

```text
小球今天 426 克，大便很多，沒看到尿酸，缸子大清潔
```

解析結果：

- animal: 小球
- weight: 426g
- waste: large feces
- urate: not observed
- cleaning: deep cleaning

語音策略：

- Web MVP 先 PASS 自製語音
- 使用者可用手機鍵盤內建語音輸入
- App 只處理文字解析
- 之後 App 階段再做原生語音或後端語音 API
- 核心不是語音，而是自然語言轉結構化紀錄

### 模組 D：成本引擎 Cost Engine

#### D1. 一次性成本

- 蛇購買價格
- 飼養箱
- 加熱墊
- 溫控器
- 躲避屋
- 水盆
- 溫濕度計
- 初始設備
- 可選折舊月份

#### D2. 電費估算

公式：

```text
每月度數 kWh = 瓦數 W × 每天使用小時 × 每月天數 × duty cycle ÷ 1000
```

欄位：

- equipment_id
- wattage
- hours_per_day
- duty_cycle
- electricity_price_per_kwh
- assigned_animals
- assigned_location

#### D3. 餌料成本池 Feeder Cost Pool

設計目的：

店家不一定 care 每隻蛇吃了什麼重量，而是 care 本月餌料用了多少、哪些蛇有吃、拒食損耗多少。

欄位：

- pool_name
- month or batch
- source_type：purchased、self_produced、mixed
- total_cost
- estimated_portions
- consumed_percentage
- remaining_percentage
- estimated_cost_per_portion
- linked_to_feeding_logs boolean

例子：

```text
2026/05 老鼠餌料池
總成本：NT$ 5,000
預估份數：250
已消耗：70%
每份估算：NT$ 20
```

#### D4. 自繁餌料成本

支援三個層級：

Level 1：手動單位成本

```text
小白鼠每隻估 NT$ 18
杜比亞 M 每隻估 NT$ 2
```

Level 2：批次成本估算

```text
本月自繁老鼠總成本 NT$ 3,000
本月可用 150 隻
單隻估 NT$ 20
```

Level 3：完整繁殖成本，未來才做。

第一版只做 Level 1 / Level 2。

#### D5. 損耗成本

餵食結果連動：

- success：正常消耗
- refused + wasted：損耗
- refused + eaten_by_other：成本轉移
- skipped：不扣成本
- live_prey_kept：回庫存或標記未消耗

#### D6. 醫療與外部成本

包含：

- 獸醫費
- 用藥費
- 檢查費
- 回診費
- 醫院寄放費
- 運輸費
- 寄養費

這些應連動位置管理與健康模組。

#### D7. 暫不做完整店務成本

第一版不做：

- 人工薪資
- 店租
- 完整會計
- POS
- ERP
- 稅務
- 利潤報表

這些可以之後放到 Shop / Enterprise 方案。

### 模組 E：位置管理 Location & Inventory Placement

目標：

讓店家、多蛇玩家、繁殖戶快速知道每隻蛇、設備、餌料、耗材在哪裡。

功能：

- 自定義位置：店內、Rack、層架、籠位、倉庫、冷凍庫、醫院、寄養地點、展場、轉移中、已售出
- 指定動物位置
- 指定設備位置
- 指定餌料 / 耗材位置
- 位置歷史
- 批次移動
- 醫院位置連動健康紀錄
- 展場位置連動販售卡與 QR 轉移

位置狀態：

- in_store
- in_rack
- in_storage
- in_hospital
- fostered
- at_event
- sold
- transferring
- deceased

### 模組 F：Dashboard / 狀態卡

首頁應呈現：

- 今天該餵誰
- 誰要換水
- 誰最近拒食
- 誰快蛻皮
- 誰在醫院
- 誰售後支援中
- 哪批餌料快用完
- 哪個 QR 轉移尚未被接收
- 本月成本概況
- 位置異常，例如醫院中 / 展場中 / 轉移中

單隻個體狀態卡：

- 目前體重
- 入手體重
- 總增重
- 最近餵食
- 最近排泄
- 最近蛻皮
- 近期拒食
- 目前位置
- 本月估算成本
- 是否有提醒
- 是否可販售
- 售後狀態，若已售出

### 模組 G：QR Code 個體護照轉移

#### G1. 核心流程

1. 店家選擇個體
2. 點擊「出售 / 轉移」
3. 設定售後支援期
4. 選擇要轉移的資料範圍
5. 系統產生一次性 transfer token
6. 產生 QR Code / 轉移連結
7. 買家掃碼
8. 買家預覽資料
9. 買家確認接收
10. 系統建立買家副本
11. 店家端標示已售出
12. 店家保留售出摘要

#### G2. 可轉移資料

- 基本資料
- 物種
- 性別
- Morph / 基因
- 出生日期
- 入手日期，視店家是否公開
- 體重紀錄
- 餵食紀錄
- 最後餵食摘要
- 排泄紀錄
- 蛻皮紀錄
- 健康摘要
- 照片
- 店家照護備註
- 售後支援期限

#### G3. 不可轉移資料

- 店家進貨成本
- 自繁餌料成本
- 成本池資料
- 利潤
- 內部備註
- 供應商資料
- 員工操作紀錄
- 其他客戶資料
- 未公開繁殖計畫

#### G4. 店家保留資料模式

預設模式：保留售出摘要。

保留：

- animal_id
- old_owner_org_id
- buyer_id optional
- sold_at
- warranty_until
- transfer_status
- final_feeding_summary
- public_snapshot
- private_sale_note optional

買家後續紀錄預設不回流店家。

買家可主動授權售後分享：

- 體重
- 餵食
- 排泄
- 蛻皮
- 環境
- 異常照片

#### G5. QR 安全設計

- QR 不直接包含完整資料
- QR 只包含一次性 token
- token 有有效期限
- token 可撤銷
- token 只能讀指定個體的轉移 snapshot
- token 使用後失效或標記已使用
- 成本與內部資料在後端打包時排除
- 買家接收前需要預覽與確認
- 建立 transfer audit log

### 模組 H：新手模式 Beginner Mode

功能：

- 新蛇入手 checklist
- 新蛇 30 天引導
- daily check-in
- 籠子大小檢查
- 躲避屋檢查
- 熱區 / 冷區 / 溫度梯度 / 濕度 / 水盆 / 墊材 / 通風 checklist
- 拒食觀察模式
- 蛻皮期模式
- 治療期模式
- 看獸醫前摘要

原則：

- 不做診斷
- 只做照護提醒與資料整理
- 根據狀態動態改變問題
- 不要每天問一樣的表單

### 模組 I：獸醫與復原追蹤

功能：

- 就診紀錄
- 診所 / 醫師
- 主訴
- 症狀
- 檢查項目
- 醫師判斷
- 治療方式
- 用藥紀錄
- 用藥提醒
- 回診提醒
- 醫療費
- 傷口照片
- 復原照片對比
- 體重復原曲線
- 食慾恢復狀態
- 獸醫摘要 PDF / Web share

### 模組 J：分享 / 外部協助

分享對象：

- 獸醫
- 店家
- 繁殖戶
- 家人
- 朋友
- 代養者
- 買家

功能：

- 限時分享連結
- 售後狀態卡
- 獸醫摘要
- 代養者模式
- 只看 / 可編輯權限
- 分享紀錄

不分享：

- 成本
- 進貨價
- 店家內部備註
- 供應商
- 其他個體資料

### 模組 K：匯入 / 匯出 / 遷移

匯出：

- CSV
- Excel
- JSON 完整備份
- PDF 個體報告
- 分享卡
- 販售卡
- 血統卡
- QR 籠卡

匯入：

- CSV 模板
- Excel 匯入
- 欄位對應
- 批次貼上蛇群清單
- 自然語言批次匯入
- 歷史摘要匯入
- 照片匯入
- 籠卡 OCR，未來
- 舊 App 截圖 OCR，未來

策略：

> 先搶未來紀錄，再補重要歷史，最後取代舊工具。

### 模組 L：分享卡 / 販售卡 / QR 籠卡

販售卡內容：

- 物種
- Morph
- 性別
- 體重
- 進食狀態
- 上次餵食
- 上次蛻皮
- 上次排便
- 父母資訊，可選
- 基因資訊，可選
- 售價
- 照片
- QR Code

QR 籠卡內容：

- 編號
- 名字
- 物種
- 性別
- 目前體重
- 上次餵食
- 上次排便
- 掃碼進入個體頁

### 模組 M：血統與基因

第一版可延後，但資料模型要預留。

功能：

- 父親 sire
- 母親 dam
- 子代 offspring
- 同窩 clutch
- 家族樹
- 配對紀錄
- 產蛋紀錄
- 孵化紀錄
- 出殼紀錄
- visible / het / possible het
- confidence：50%、66%、100%、inferred
- evidence log
- 子代表現反推父母可能隱藏基因
- Morph 中英對照

---

## 6. 第一版 Web MVP 範圍

第一版不要做原生 App，不要做自製 Web 語音，不要做完整 marketplace。

### 6.1 必做功能

1. 個體管理
2. 日常紀錄：體重、體長、餵食、排泄、蛻皮、清潔、健康觀察
3. 位置管理
4. Dashboard
5. 成本池簡易版
6. 電費估算簡易版
7. QR Code 個體轉移簡易版
8. 店家已售出標記
9. 買家接收頁
10. CSV / JSON 匯出
11. 一句話文字輸入簡易版，可後補

### 6.2 可以延後

- Web 自製語音辨識
- App 推播
- App Store / Google Play
- 離線同步
- 原生相機掃 QR
- AI 圖片辨識
- AI 醫療判斷
- 完整血統圖
- 完整 ERP
- 人工費 / 店租 / 完整會計
- Marketplace
- 社群論壇
- 活體交易金流

---

## 7. 技術方向與環境建議

### 7.1 核心策略

第一版：

> Web / PWA 先行，不急著做 Android / iOS 原生 App。

原因：

- 可在 Android / iOS / PC 使用
- 店家可用 PC 後台
- 不要求使用者買 iPad 或特定設備
- 開發速度快
- 容易驗證產品邏輯
- 未來可再用 Expo 做手機 App

### 7.2 第一版建議技術棧

Frontend：

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui，可選
- React Hook Form
- Zod
- lucide-react
- qrcode
- date-fns

Backend / DB：

- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Supabase Row Level Security
- Supabase Edge Functions，未來可選

Deploy：

- Vercel

Development：

- VS Code
- Node.js LTS
- pnpm
- Git
- Supabase Cloud

### 7.3 第一版暫不建議

暫時不要先用：

- Android Studio
- Xcode
- Kotlin 原生 Android
- Swift 原生 iOS
- Flutter
- React Native / Expo，等 Web MVP 穩定後再做
- Docker，第一週可不碰
- Supabase Local，等 schema 稍微穩定後再補
- Kubernetes
- 自架 PostgreSQL
- 自架 Auth
- 完整 CI/CD
- Pixi，第一版先不用

### 7.4 Pixi 判斷

Pixi 不是不好，但第一版不建議當主軸。

原因：

- 第一版是 Next.js / React / TypeScript Web App
- Node / pnpm 生態已足夠
- Pixi 多一層環境管理，初期可能拖慢
- 目前還不是 Python / ML / OCR / crawler 多語言專案

未來適合加入 Pixi 的情境：

- 有 Python parser
- 有 OCR
- 有 AI 分析 scripts
- 有資料清洗 pipeline
- 有爬蟲
- 有本地 evaluation
- 專案變成 Node + Python 混合

目前建議：

```text
先不用 Pixi
先用 Node.js LTS + pnpm + Next.js + Supabase
```

### 7.5 未來 App 技術路線

當 Web MVP 跑順後，再做：

- React Native
- Expo
- Expo Router
- Supabase client
- Camera / QR scanning
- Push notification
- Offline local cache
- Photo upload
- Mobile quick actions

未來架構：

```text
Web 前端：Next.js
Mobile 前端：React Native / Expo
共用後端：Supabase
共用語言：TypeScript
共用邏輯：cost engine / parser / permissions
```

### 7.6 未來可能的 Monorepo 結構

第一版不一定要 monorepo，避免過早複雜。

未來可演進為：

```text
snake-care/
├── apps/
│   ├── web/
│   └── mobile/
├── packages/
│   ├── db-types/
│   ├── cost-engine/
│   ├── parser/
│   ├── permissions/
│   └── shared-ui/
└── supabase/
```

---

## 8. 建議專案初始化

### 8.1 建立 Next.js 專案

```bash
pnpm create next-app snake-care-app
cd snake-care-app
```

建議選項：

```text
TypeScript: Yes
ESLint: Yes
Tailwind CSS: Yes
src directory: Yes
App Router: Yes
Turbopack: Yes
Import alias: Yes
```

### 8.2 安裝基本套件

```bash
pnpm add @supabase/supabase-js
pnpm add zod react-hook-form @hookform/resolvers
pnpm add lucide-react
pnpm add qrcode
pnpm add date-fns
```

若使用 shadcn/ui：

```bash
pnpm dlx shadcn@latest init
```

---

## 9. 建議資料夾結構

```text
snake-care-app/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── dashboard/
│   │   ├── animals/
│   │   ├── animals/[id]/
│   │   ├── logs/
│   │   ├── costs/
│   │   ├── locations/
│   │   ├── transfers/
│   │   ├── shop/
│   │   └── api/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── animals/
│   │   ├── logs/
│   │   ├── costs/
│   │   ├── locations/
│   │   ├── transfer/
│   │   └── ui/
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   ├── validators/
│   │   ├── parser/
│   │   ├── cost-engine/
│   │   └── permissions/
│   │
│   ├── types/
│   └── styles/
│
├── supabase/
│   ├── migrations/
│   └── seed.sql
│
├── docs/
│   ├── product-blueprint.md
│   ├── database-schema.md
│   ├── roadmap.md
│   └── ai-handoff.md
│
├── public/
└── package.json
```

---

## 10. 第一版頁面規劃

### `/dashboard`

首頁總覽：

- 今天該餵誰
- 誰要換水
- 誰最近拒食
- 誰在醫院
- 哪批餌料快用完
- 哪個 QR 轉移尚未被接收
- 本月成本
- 位置異常

### `/animals`

個體列表：

- 名字
- 物種
- Morph
- 體重
- 位置
- 狀態
- 是否售後中
- 是否可販售

### `/animals/[id]`

單隻個體頁：

- Profile
- 體重曲線
- 最近餵食
- 最近排泄
- 最近蛻皮
- 健康紀錄
- 成本摘要
- 位置
- 照片
- 轉移紀錄

### `/logs/new`

新增紀錄：

- 體重
- 體長
- 餵食
- 排泄
- 蛻皮
- 清潔
- 健康觀察

### `/quick-log`

一句話紀錄：

- 文字輸入
- parser 解析
- 欄位預覽
- 手動修正
- 寫入紀錄

語音先不做，只保留文字框。

### `/costs`

成本：

- 餌料成本池
- 電費估算
- 醫療費
- 設備折舊
- 拒食損耗
- 每隻蛇估算成本

### `/locations`

位置管理：

- 店內
- Rack
- 籠位
- 倉庫
- 醫院
- 寄養
- 展場
- 已售出
- 轉移中

### `/transfers`

QR 轉移管理：

- 建立轉移 token
- 產生 QR Code
- 設定有效期限
- 設定售後期限
- 過濾可轉移資料
- 買家接收頁
- 店家已售出狀態

### `/transfer/[token]`

買家接收頁：

- 顯示預覽資料
- 顯示店家名稱
- 顯示個體基本資料
- 顯示最後餵食
- 顯示售後期限
- 確認接收
- 建立買家副本

---

## 11. 第一版資料表草案

先簡化，但要保留擴充性。

### 帳號與組織

```text
profiles
organizations
organization_members
```

### 個體

```text
animals
animal_photos
animal_status_history
```

### 位置

```text
locations
animal_location_history
inventory_location_items
```

### 日常紀錄

```text
weight_logs
length_logs
feeding_logs
waste_logs
shed_logs
cleaning_logs
health_logs
```

### 成本

```text
feeder_cost_pools
feeder_inventory
cost_records
equipment
electricity_rules
```

### 轉移

```text
transfer_tokens
animal_transfers
transfer_snapshots
share_links
```

### 提醒

```text
reminders
```

### 未來再加

```text
genes
animal_genes
pairings
clutches
offspring
vet_visits
medication_logs
audit_logs
```

---

## 12. 權限與資料安全原則

### 12.1 基本原則

- 個人使用者只能看自己的資料
- 店家組織成員可看組織資料
- 買家接收後得到自己的副本
- 店家成本資料不轉移
- 店家內部備註不轉移
- 買家後續紀錄預設不回流店家
- 售後分享必須由買家授權
- QR token 必須有有效期限與可撤銷能力

### 12.2 QR 轉移資料分層

Public Transfer Data：

- 給買家的資料
- 可包含基本照護履歷

Private Business Data：

- 店家成本
- 進貨價
- 利潤
- 供應商

Internal Notes：

- 店家內部備註
- 員工紀錄

Cost Data：

- 餌料成本池
- 自繁成本
- 設備折舊
- 醫療成本，除非轉成公開健康摘要

---

## 13. 語音輸入策略

第一版 Web 先 PASS 自製語音。

原因：

- Web Speech API 相容性不穩
- iOS / Safari / PWA 可能有限制
- 自己串語音 API 會有成本
- MVP 核心不是語音，而是資料模型與使用流程

第一版做：

- 文字輸入框
- 使用者可用手機鍵盤內建語音輸入
- App 只處理文字解析

未來做：

- Web Speech API Beta
- App 原生語音
- 後端語音 API，Pro / Shop 方案

---

## 14. 商業模式草案

### Free

- 少量個體
- 基本紀錄
- 基本提醒
- 本地 / 雲端基本儲存
- CSV 匯出

### Pro

- 更多個體
- 雲端同步
- 成本分析
- 一句話紀錄額度
- 照片備份
- PDF 匯出
- 分享卡
- 狀態卡

### Breeder

- 無限個體
- 血統
- 配對
- clutch
- 子代
- QR 籠卡
- 批次餵食
- 販售卡
- 個體轉移
- 基因 evidence chain

### Shop

- 店家帳號
- 多員工
- 餌料成本池
- 批次餵食
- 已售出標記
- 保固 / 售後支援
- QR 個體護照
- 店家品牌頁
- 買家接收狀態
- 售後分享管理

---

## 15. 開發 Roadmap

### Phase 0：Prototype

已完成：

- Markdown 產品藍圖
- HTML 產品藍圖
- 手機版 HTML Demo
- 無 JS 手機版 HTML Demo

目標：

- 確認資訊架構
- 確認模組位置
- 確認店家與買家流程

### Phase 1：Web MVP Core

做：

- Next.js 專案初始化
- Supabase 設定
- Auth
- animals
- locations
- basic logs
- dashboard

不做：

- App
- 語音
- AI 圖片
- Marketplace

### Phase 2：成本與店家基礎

做：

- feeder_cost_pools
- feeding status
- cost records
- electricity rules
- location inventory
- batch feeding simple mode

### Phase 3：QR 個體轉移

做：

- transfer token
- QR code
- transfer snapshot
- buyer preview
- accept transfer
- seller sold status
- warranty period

### Phase 4：Lazy Input

做：

- text parser
- preview fields
- manual correction
- save multiple logs

### Phase 5：Shop / Breeder

做：

- organizations
- organization_members
- batch operations
- sales list
- QR cage card
- breeder data model
- genes basic version

### Phase 6：Mobile App

做：

- Expo app
- QR scanning
- photo upload
- push notification
- offline cache
- native quick actions
- voice input, optional

---

## 16. 目前最重要的產品判斷

1. 第一版不要做原生 App，先做 Web / PWA。
2. Web 語音先 PASS，先做文字紀錄與 parser。
3. 店家版餌料不應強迫精準重量，要支援成本池與份數。
4. QR Code 個體護照是核心差異化。
5. 位置管理對店家很重要，應列入核心模組。
6. 成本與內部備註必須跟公開轉移資料分離。
7. 買家接收的是副本，不是把店家原資料搬走。
8. 店家預設保留售出摘要，不預設看買家後續紀錄。
9. 新手模式不能做醫療診斷，只做提醒與資料整理。
10. 未來可擴成 App，但現在用 VS Code + Next.js + Supabase 足夠。

---

## 17. 給 AI / 開發者的工作原則

在協助此專案時，請遵守：

- 不要過早引入複雜架構。
- 不要一開始做 Android / iOS 原生。
- 不要把 marketplace 當第一版。
- 不要把語音辨識當核心。
- 不要強迫店家精準記錄每個餌料重量。
- 不要讓成本、進貨價、內部備註外流到買家。
- 不要做 AI 醫療診斷。
- 優先完成資料模型與核心 CRUD。
- 優先完成 QR 轉移與資料權限分層。
- UI 先手機優先，但也要保留 PC 店家後台可能性。
- 所有記錄都要允許 unknown / estimated / seller_reported 等不完整資料狀態。
- 產品應支援粗略紀錄，不應只服務完美資料輸入者。

---

## 18. 第一個可交付開發目標

請先做一個 Web MVP，包含：

1. 登入 / 使用者 profile
2. 新增個體
3. 個體列表
4. 單隻個體頁
5. 新增餵食紀錄
6. 新增體重紀錄
7. 新增排泄紀錄
8. 新增蛻皮紀錄
9. 位置管理
10. Dashboard
11. 餌料成本池簡易版
12. QR 轉移 demo

不要做：

- App
- 語音
- marketplace
- 完整 ERP
- 完整基因系統

---

## 19. 最後總結

本專案的核心不是「又一個爬蟲紀錄 App」，而是：

> 讓每一隻蛇或爬蟲都有可持續、可交接、可追蹤的生命履歷。

第一版要證明的是：

- 使用者是否願意持續紀錄
- 店家是否需要 QR 個體轉移
- 餌料成本池是否比精準記帳更符合店家
- 位置管理是否能解決店家找不到個體 / 設備 / 餌料的痛點
- 買家是否因接收完整紀錄而更安心

技術上：

> 第一版用 VS Code + Next.js + TypeScript + Tailwind + Supabase Cloud + Vercel 即可。  
> 等 Web MVP 成功後，再考慮 Expo App、語音、推播、離線與原生掃 QR。
