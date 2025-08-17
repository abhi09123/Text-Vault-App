// Input validation and sanitization utilities

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 254
}

export const validatePassword = (password: string): boolean => {
  return password.length >= 6 && password.length <= 128
}

export const sanitizeString = (input: string, maxLength: number = 1000): string => {
  return input.trim().slice(0, maxLength)
}

export const sanitizeHtml = (html: string): string => {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

export const sanitizeUUID = (uuid: string): string => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid) ? uuid : ''
}

export const validateCaptureTitle = (title: string): boolean => {
  return title.length > 0 && title.length <= 200
}

export const validateCaptureContent = (content: string): boolean => {
  return content.length > 0 && content.length <= 50000
}

export const validateFolderName = (name: string): boolean => {
  return name.length > 0 && name.length <= 100 && !/[<>:"/\\|?*]/.test(name)
}