export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("照片讀取失敗"));
      }
    });
    reader.addEventListener("error", () => reject(reader.error ?? new Error("照片讀取失敗")));
    reader.readAsDataURL(file);
  });
}
