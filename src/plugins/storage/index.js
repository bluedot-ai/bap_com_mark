/**
 * PREFIX 填写子应用前缀
 */
const PREFIX = 'MESHM_'
const PPREFIX = 'MESH_'
function formatKey(key) {
  return (PREFIX + key).toUpperCase()
}

/**
 * AUTH
 */
const USER_NAME = formatKey('username')
const TENANT = formatKey('tenant')
const LANG = PPREFIX + 'LANG'
const TOKEN = PPREFIX + 'AUTH_TOKEN'
const CID = PPREFIX + 'cid'
const GATEWAY_DOMAIN = PPREFIX + 'gateway_domain'
const IS_ADMIN = PPREFIX + 'is_admin'
const MONITOR_QUERY = formatKey('monitorquery')
const AUTH_TOKEN = 'AUTH_TOKEN'

/**
 * AppPlatform
 * 记住上次选择的平台和版本
 */
const AppPlatform = formatKey('AppPlatform')
// cache
let currentTenant = null

export const _localStorage = {
  get lang() {
    // 默认语言：中文简体
    return localStorage.getItem(LANG)
  },

  set lang(lang) {
    localStorage.setItem(LANG, lang)
  },
  // auth_token
  get auth_token() {
    return localStorage.getItem(AUTH_TOKEN)
  },
  set auth_token(token) {
    localStorage.setItem(AUTH_TOKEN, token)
  },
  //  mesh token
  get token() {
    return localStorage.getItem(TOKEN)
  },
  set token(token) {
    localStorage.setItem(TOKEN, token)
  },
  get cid() {
    return localStorage.getItem(CID)
  },
  set cid(token) {
    localStorage.setItem(CID, token)
  },
  get gateway_domain() {
    return localStorage.getItem(GATEWAY_DOMAIN)
  },

  set gateway_domain(gateway_domain) {
    localStorage.setItem(GATEWAY_DOMAIN, gateway_domain)
  },
  get is_admin() {
    return localStorage.getItem(IS_ADMIN)
  },

  set is_admin(is_admin) {
    localStorage.setItem(IS_ADMIN, is_admin)
  },

  // tenant
  // 读取 LocalStorage 记录的租户名 ( 当前租户 )，如果没有记录，则回退到 default
  get tenant() {
    if (currentTenant) return currentTenant
    currentTenant = localStorage.getItem(TENANT) || 'default'
    return currentTenant
  },
  set tenant(t) {
    currentTenant = t
    localStorage.setItem(TENANT, t)
  },
  // userName
  get userName() {
    return localStorage.getItem(USER_NAME)
  },
  set userName(n) {
    localStorage.setItem(USER_NAME, n)
  },
  // 上一次选择的运行环境
  get appPlatform() {
    return JSON.parse(localStorage.getItem(AppPlatform))
  },
  set appPlatform(p) {
    localStorage.setItem(AppPlatform, JSON.stringify(p))
  },
  get monitorQuery() {
    return localStorage.getItem(MONITOR_QUERY)
  },
  set monitorQuery(monitorQuery) {
    localStorage.setItem(MONITOR_QUERY, monitorQuery)
  },
  set user(data) {
    localStorage.setItem('MESH_user', data)
  },
  get user() {
    return localStorage.getItem('MESH_user')
  },
  clear: () => {
    // 只保留语言
    const lang = localStorage.getItem(LANG)
    localStorage.clear()
    if (lang) {
      localStorage.setItem(LANG, lang)
    }
  },

  getItem(key) {
    return localStorage.getItem(formatKey(key))
  },

  setItem(key, val) {
    return localStorage.setItem(formatKey(key), val)
  },
  removeItem(key) {
    return localStorage.removeItem(formatKey(key))
  }
}

export default function install(Vue) {
  Vue.prototype.$storage = _localStorage
}
export { PREFIX, PPREFIX }
