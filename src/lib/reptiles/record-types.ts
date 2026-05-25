import type { RecordTypeId } from "./types";

export type RecordTypeDefinition = {
  id: RecordTypeId;
  label: string;
  description: string;
};

export const recordTypes: RecordTypeDefinition[] = [
  { id: "feeding", label: "餵食", description: "餌料、份量、結果與備註" },
  { id: "weight", label: "體重", description: "重量、測量狀態與備註" },
  { id: "length", label: "體長", description: "體長、測量方式與備註" },
  { id: "waste", label: "排泄", description: "糞便、尿酸、狀態與照片" },
  { id: "shed", label: "蛻皮", description: "蛻皮日期、完整度與照片" },
  { id: "cleaning", label: "清潔/換水", description: "換水、局部清潔或大清" },
  { id: "health", label: "健康觀察", description: "異常、嚴重度、照片與追蹤" },
];
