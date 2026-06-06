# Genetic Outcome Preview MVP Note

Date: 2026-06-06

## 新增內容

這次新增「子代機率預覽」的 MVP 切片，放在個體詳情頁的 `基因` 區塊。

目前功能：

- 可以替父系加入一個或多個基因假設。
- 可以替母系加入一個或多個基因假設。
- 每個基因可以設定狀態：
  - `Het / 一份基因`
  - `Visual / 可視`
  - `Super / 兩份可視`
  - `未帶此基因`
- 會產生子代機率表，欄位包含：
  - 機率
  - Traits
  - #Traits
  - Morph Name
- 計算核心已抽到 `src/lib/reptiles/genetic-calculator.ts`，避免把遺傳邏輯寫死在 UI 裡。

目前內建的 hognose trait MVP catalog：

- Amelanistic：recessive
- Axanthic：recessive
- Lavender：recessive
- Arctic：incomplete dominant
- Anaconda：incomplete dominant

## Reference

0. PYTHONFORBId - 台灣球蟒基因表  
   https://pythonforbid.com/gene/

   重點：
   - 可作為球蟒基因中英文對照的第一批參考來源。
   - 若 trait library 找得到中文名，UI 顯示格式應優先採 `中文名 / English Name`。
   - 若尚未建立中文對照，不要硬翻；先純顯示英文，之後再補資料。
   - 風險註記要保留，包含 `搖頭隱憂`、`畸形隱憂`、`超級體死亡`。
   - UI 必須把健康或畸形風險用紅色警告呈現，避免使用者把高風險配對當成普通結果。

1. MorphMarket Support Center - Genetic Calculators  
   https://support.morphmarket.com/article/214-genetic-calculators

   重點：
   - offspring 從父母各自取得基因 copy。
   - dominant trait 單 copy 即可可視。
   - recessive trait 需要兩份 copy 才會可視。
   - incomplete dominance 在單 copy 與雙 copy 時會有不同外觀。
   - MorphMarket 也明確提醒這是爬蟲社群常用的簡化模型，不是完整遺傳學模型。

2. MorphMarket Morphpedia - Arctic Hognose  
   https://www.morphmarket.com/morphpedia/hognose-snakes/arctic/

   重點：
   - Arctic 在 Morphpedia 上標示為 `Incomplete Dominant`。
   - Super Arctic 是 Arctic 的雙 copy / super form。

3. ReptiDex Hognose Snake Morph Guide  
   https://reptidex.com/genetics/hognose-snake

   重點：
   - Anaconda 被描述為 dosage-dependent，heterozygous 與 homozygous 表現不同。
   - 文件也指出 hobby 常把這類 trait 稱為 co-dominant，但較正確的模型是 incomplete dominant。

4. breeder.io Hognose Snake Morph Calculator  
   https://breeder.io/info/hognose_snake_morph_calculator

   重點：
   - 其計算器 UI 也把公母、morph、基因選擇與子代機率表分開處理。
   - 這支持本 MVP 先把父系/母系假設與結果表分層，而不是只做單一文字欄位。

## MVP 限制

這不是完整 MorphMarket clone。

目前只處理：

- recessive
- dominant
- incomplete dominant
- 多基因獨立組合

尚未處理：

- 同 locus 多 allele 複雜互斥關係
- possible het 的機率傳遞
- line-bred / polygenic trait
- trait 之間的 combo 命名規則，例如 Snow、Coral、Grey Fog 等商業 morph name
- 物種完整 trait database
- 基因檢測結果與繁殖證據自動推論
- trait 中英文對照與健康風險資料庫尚未建立

## Trait Library UI 規則

未來擴充基因資料時，trait 欄位應至少包含：

- `englishName`：英文名，必填。
- `zhName`：中文名，可空。空值時 UI 只顯示英文。
- `inheritance`：遺傳模式，例如 recessive、dominant、incomplete dominant。
- `riskTags`：風險標籤，例如 wobble risk、deformity risk、super lethal。
- `riskNote`：使用者可讀的風險說明。
- `referenceUrls`：資料來源。

顯示規則：

- 有中文：`白化 / Albino`
- 無中文：`Albino`
- 有健康或畸形風險：在結果列與 trait detail 顯示紅色警告文字。
- 高風險配對，例如可能產生嚴重畸形或超級體死亡時，繁殖計算結果上方要顯示紅色警告區塊。

## 下一步建議

1. 建立正式 trait library 管理頁，讓不同物種有自己的 trait catalog。
2. 補 `possible het` 機率傳遞，避免只顯示文字但不參與計算。
3. 把父系/母系選擇連動到現有個體資料，讓 calculator 可以直接讀取父母 profile 的 genes。
4. 增加 combo morph name mapping，例如 `Albino + Axanthic = Snow`。
5. 把附件 evidence 和 gene record 連起來，讓每個基因狀態可以追溯來源。
