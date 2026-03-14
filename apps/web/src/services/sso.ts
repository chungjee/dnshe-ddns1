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

export function initSSO(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.SYNOSSO) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = `${SSO_CONFIG.oauthserver_url}/webman/sso/synoSSO-1.0.0.js`
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('SSO SDK 加载失败，请检查网络连接'))
    document.head.appendChild(script)
  })
}

export async function login(callback?: (response: SSOResponse) => void): Promise<void> {
  try {
    await initSSO()
    
    if (!window.SYNOSSO) {
      throw new Error('SSO SDK 加载失败')
    }
    
    window.SYNOSSO.init({
      oauthserver_url: SSO_CONFIG.oauthserver_url,
      app_id: SSO_CONFIG.app_id,
      redirect_uri: SSO_CONFIG.redirect_uri,
      callback: (response) => {
        if (callback) {
          callback(response)
        }
      }
    })
    
    window.SYNOSSO.login()
  } catch (error: any) {
    console.error('SSO 登录初始化失败:', error)
    if (callback) {
      callback({ status: 'error', error: error.message })
    }
  }
}

export function logout(callback?: () => void): void {
  if (window.SYNOSSO) {
    window.SYNOSSO.logout(callback)
  } else if (callback) {
    callback()
  }
}

export async function exchangeToken(accessToken: string) {
  const response = await apiClient.get('/auth/sso/exchange', {
    params: { access_token: accessToken },
  })
  return response.data
}

export async function getSsoConfig() {
  const response = await apiClient.get('/auth/sso/config')
  return response.data
}
