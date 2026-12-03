/**
 * 运行时注入的 Agent 地址。
 * 由 config/dev.ts / config/prod.ts 的 defineConstants 写入，构建时替换字面量。
 */
declare const BASE_URL: string;

export const baseUrl: string = BASE_URL;
