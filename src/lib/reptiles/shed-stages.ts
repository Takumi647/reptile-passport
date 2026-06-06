export const shedStageOptions: Array<[string, string]> = [
  ["cloudy", "矇眼"],
  ["clear", "退矇"],
  ["in-progress", "正在蛻皮"],
  ["complete", "完整蛻皮"],
  ["partial", "不完整蛻皮"],
  ["stuck", "卡皮/殘留"],
];

export function legacyShedCompleteToStage(value?: string): string {
  const legacyStageMap: Record<string, string> = {
    complete: "complete",
    partial: "partial",
    stuck: "stuck",
  };

  return value ? legacyStageMap[value] ?? "" : "";
}
