import apiClient from './api'

export interface SSOConfig {
  oauthserver_url: string
  app_id: string
  redirect_uri: string
}

export interface SSOResponse {
  status: string
  access_token?: string
  error?: string
}

const SSO_CONFIG: SSOConfig = {
  oauthserver_url: import.meta.env.VITE_SSO_SERVER_URL || 'https://chungjee.familyds.org:9843',
  app_id: import.meta.env.VITE_SSO_APP_ID || 'f48255f3491efa04bb2fca9ae8d5a246',
  redirect_uri: import.meta.env.VITE_SSO_REDIRECT_URI || `${window.location.origin}/auth/sso/callback`,
}

declare global {
  interface Window {
    SYNOSSO?: {
      init: (config: SSOConfig & { callback: (response: SSOResponse) => void }) => void
      login: () => void
      logout: (callback?: () => void) => void
    }
  }
}

// 调试辅助函数
function debugLog(category: string, message: string, data?: any) {
  const prefix = `[SSO-DEBUG] [${category}]`
  if (data !== undefined) {
    console.log(prefix, message, data)
  } else {
    console.log(prefix, message)
  }
}

export function initSSO(): Promise<void> {
  debugLog('INIT', '开始加载 SSO SDK')
  debugLog('INIT', 'SSO 配置', SSO_CONFIG)

  return new Promise((resolve, reject) => {
    if (window.SYNOSSO) {
      debugLog('INIT', 'SDK 已加载，跳过')
      resolve()
      return
    }

    const scriptUrl = `${SSO_CONFIG.oauthserver_url}/webman/sso/synoSSO-1.0.0.js`
    debugLog('INIT', '加载 SDK 脚本', scriptUrl)

    const script = document.createElement('script')
    script.src = scriptUrl
    script.onload = () => {
      debugLog('INIT', 'SDK 脚本加载成功')
      debugLog('INIT', 'window.SYNOSSO 状态', !!window.SYNOSSO)
      resolve()
    }
    script.onerror = (e) => {
      debugLog('INIT', 'SDK 脚本加载失败', e)
      reject(new Error('SSO SDK 加载失败，请检查网络连接'))
    }
    document.head.appendChild(script)
  })
}

export function loginWithPopup(): Promise<SSOResponse> {
  debugLog('POPUP', '开始 SDK 登录流程')

  return new Promise((resolve, reject) => {
    if (!window.SYNOSSO) {
      debugLog('POPUP', 'SYNOSSO 对象不存在')
      reject(new Error('SSO SDK 未加载，请稍后重试'))
      return
    }

    debugLog('POPUP', 'window.SYNOSSO 状态', {
      hasLogin: typeof window.SYNOSSO.login === 'function',
      hasInit: typeof window.SYNOSSO.init === 'function',
      hasLogout: typeof window.SYNOSSO.logout === 'function',
    })

    let handled = false
    let callbackCount = 0
    
    const handleCallback = (response: SSOResponse) => {
      callbackCount++
      debugLog('CALLBACK', `第 ${callbackCount} 次收到 SDK 回调`, response)
      
      if (handled) {
        debugLog('CALLBACK', '忽略已处理的回调', response)
        return
      }

      // 输出完整的回调内容到控制台
      console.log(`=== SSO SDK 回调 #${callbackCount} ===`)
      console.log('response:', response)
      console.log('response.status:', response.status)
      console.log('response.access_token:', response.access_token)
      console.log('response 完整 JSON:', JSON.stringify(response, null, 2))
      console.log('========================')
      
      // 使用 alert 确认收到回调
      // eslint-disable-next-line no-alert
      // alert(`收到第 ${callbackCount} 次回调:\nstatus: ${response.status}\naccess_token: ${response.access_token || '无'}`)
      
      // 根据 Synology SSO 文档，只要 access_token 存在就认为登录成功
      if (response.access_token) {
        debugLog('CALLBACK', '登录成功，返回 token')
        handled = true
        resolve(response)
      } else if (response.status === 'not_login') {
        debugLog('CALLBACK', '用户未登录或取消登录')
        handled = true
        reject(new Error('用户未登录或取消登录'))
      } else {
        // 没有 access_token，等待下一个回调
        debugLog('CALLBACK', `等待下一个回调 (当前 status: ${response.status})`)
      }
    }

    debugLog('POPUP', '初始化 SDK', {
      oauthserver_url: SSO_CONFIG.oauthserver_url,
      app_id: SSO_CONFIG.app_id,
      redirect_uri: SSO_CONFIG.redirect_uri,
    })

    window.SYNOSSO.init({
      oauthserver_url: SSO_CONFIG.oauthserver_url,
      app_id: SSO_CONFIG.app_id,
      redirect_uri: SSO_CONFIG.redirect_uri,
      callback: handleCallback,
    })

    debugLog('POPUP', '调用 SYNOSSO.login()')
    window.SYNOSSO.login()
  })
}

export function loginWithRedirect(): void {
  const state = Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
  localStorage.setItem('sso_state', state);
  
  const oauthUrl = `${SSO_CONFIG.oauthserver_url}/webman/sso/SSOOauth.cgi?` +
    `app_id=${SSO_CONFIG.app_id}&` +
    `scope=user_id&` +
    `synossoJSSDK=false&` +
    `redirect_uri=${encodeURIComponent(SSO_CONFIG.redirect_uri)}&` +
    `state=${state}`;
  
  debugLog('REDIRECT', '使用重定向方式登录')
  debugLog('REDIRECT', 'sso_state 存储为:', state)
  debugLog('REDIRECT', '重定向 URL:', oauthUrl)
  window.location.href = oauthUrl;
}

export async function login(): Promise<void> {
  debugLog('LOGIN', '=== 开始 SSO 登录流程 ===')
  debugLog('LOGIN', '当前页面 URL', window.location.href)
  debugLog('LOGIN', '当前页面 origin', window.location.origin)
  
  // 使用重定向方式，更可靠
  debugLog('LOGIN', '使用重定向方式登录')
  loginWithRedirect()
  
  // 重定向方式不会返回 promise，需要用户在 callback 页面处理
  return Promise.resolve()
}

export function logout(callback?: () => void): void {
  debugLog('LOGOUT', '执行登出')
  if (window.SYNOSSO) {
    window.SYNOSSO.logout(callback)
  } else if (callback) {
    callback()
  }
}

export async function exchangeToken(accessToken: string) {
  debugLog('EXCHANGE', '开始 token 交换', { accessToken: accessToken.substring(0, 20) + '...' })
  
  try {
    const response = await apiClient.get('/auth/sso/exchange', {
      params: { access_token: accessToken },
    })
    debugLog('EXCHANGE', 'Token 交换成功', response.data)
    return response.data
  } catch (error: any) {
    debugLog('EXCHANGE', 'Token 交换失败', error.message)
    throw error
  }
}

export async function getSsoConfig() {
  debugLog('CONFIG', '获取 SSO 配置')
  const response = await apiClient.get('/auth/sso/config')
  debugLog('CONFIG', 'SSO 配置', response.data)
  return response.data
}

/**
 * 验证 SSO Token（无映射时不抛错）
 */
export async function verifySsoToken(accessToken: string) {
  debugLog('VERIFY', '验证 SSO Token', { accessToken: accessToken.substring(0, 20) + '...' })
  
  try {
    const response = await apiClient.get('/auth/sso/verify', {
      params: { access_token: accessToken },
    })
    debugLog('VERIFY', '验证结果', response.data)
    return response.data
  } catch (error: any) {
    debugLog('VERIFY', '验证失败', error.message)
    throw error
  }
}

/**
 * 获取智能推荐（用户名匹配）
 */
export async function getSsoRecommendation(tempToken: string) {
  debugLog('RECOMMEND', '获取智能推荐')
  
  const response = await apiClient.get('/auth/sso/recommend', {
    headers: {
      'X-Sso-Temp-Token': tempToken,
    },
  })
  
  return response.data
}

/**
 * 验证 HIS 账号密码
 */
export async function verifyHisCredentials(username: string, password: string) {
  debugLog('VERIFY-HIS', '验证 HIS 账号', { username })
  
  const response = await apiClient.post('/auth/sso/bind/verify', {
    username,
    password,
  })
  
  return response.data
}

/**
 * 绑定现有账号
 */
export async function bindHisAccount(tempToken: string, hisUserId: number, hisUsername: string) {
  debugLog('BIND', '绑定账号', { hisUserId, hisUsername })
  
  const response = await apiClient.post('/auth/sso/bind', {
    hisUserId,
    hisUsername,
  }, {
    headers: {
      'X-Sso-Temp-Token': tempToken,
    },
  })
  
  return response.data
}

/**
 * 发送邮箱验证码
 */
export async function sendEmailCode(tempToken: string, email: string) {
  debugLog('EMAIL-CODE', '发送验证码', { email })
  
  const response = await apiClient.post('/auth/sso/send-code', {
    email,
  }, {
    headers: {
      'X-Sso-Temp-Token': tempToken,
    },
  })
  
  return response.data
}

/**
 * 验证邮箱验证码
 */
export async function verifyEmailCode(tempToken: string, email: string, code: string) {
  debugLog('EMAIL-CODE', '验证验证码', { email, code })
  
  const response = await apiClient.post('/auth/sso/verify-code', {
    email,
    code,
  }, {
    headers: {
      'X-Sso-Temp-Token': tempToken,
    },
  })
  
  return response.data
}

/**
 * 注册并绑定
 */
export async function registerAndBind(
  tempToken: string,
  data: {
    username: string
    password: string
    realName: string
    email: string
    userType: string
    phone?: string
    emailVerified: boolean
  }
) {
  debugLog('REGISTER', '注册并绑定', { username: data.username, email: data.email })
  
  const response = await apiClient.post('/auth/sso/register', data, {
    headers: {
      'X-Sso-Temp-Token': tempToken,
    },
  })
  
  return response.data
}
