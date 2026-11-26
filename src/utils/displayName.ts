/**
 * 去掉源站房系名开头的卷次/房支编号（如 0、1、20），仅用于展示。
 */
export function displayFamilyName(name: string): string {
  return name.replace(/^\d+/, '').trim()
}
