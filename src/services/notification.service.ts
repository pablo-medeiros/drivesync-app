import { NotificationType } from "../hooks/notification.context"

let notifyFn: ((msg: string, type: NotificationType) => void) | null = null

export const setNotify = (fn: typeof notifyFn) => {
  notifyFn = fn
}

export const notifyError = (message: string) => {
  notifyFn?.(message, 'error')
}

export const notifyInfo = (message: string) => {
  notifyFn?.(message, 'info')
}

export const notifySuccess = (message: string) => {
  notifyFn?.(message, 'success')
}