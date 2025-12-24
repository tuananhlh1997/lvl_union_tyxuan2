import CryptoJS from 'crypto-js'

const SECRET_KEY = 'hrm-secret-key-2024'

export const encryptToken = (token: string): string => {
  return CryptoJS.AES.encrypt(token, SECRET_KEY).toString()
}

export const decryptToken = (encryptedToken: string): string => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedToken, SECRET_KEY)
    return bytes.toString(CryptoJS.enc.Utf8)
  } catch (err) {
    console.error('Failed to decrypt token:', err)
    return ''
  }
}
