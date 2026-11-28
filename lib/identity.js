/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（CDKL5 缺乏症 · 小激酶宝 Cdkl5Pal · R3 #11）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（cdkl5-main）。
 * `API_PREFIX` 必须为包名 slug（cdkl5-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'cdkl5-main'
export const PACKAGE_NAME = '@xyb-community/cdkl5-workbench'
export const API_PREFIX = 'cdkl5'
export const HOME_DIR = 'cdkl5'
export const DB_FILE = 'cdkl5_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7871
