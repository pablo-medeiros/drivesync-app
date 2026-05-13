import React, { createContext, useContext, useState } from 'react'

export type NotificationType = 'error' | 'success' | 'info';
type Notification = {
  id: string
  message: string
  type: NotificationType
}

interface NotificationContextType {
  notify: (n: Omit<Notification, 'id'>) => void
}

const NotificationContext = createContext<NotificationContextType>({} as any)

export const useNotification = () => useContext(NotificationContext)

export const NotificationProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const notify: NotificationContextType['notify'] = (n) => {
    const id = crypto.randomUUID()

    setNotifications((prev) => [...prev, { ...n, id }])

    setTimeout(() => {
      setNotifications((prev) => prev.filter((i) => i.id !== id))
    }, 4000)
  }

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}

      {/* UI */}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 w-80">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3 rounded shadow text-sm ${
              n.type === 'error'
                ? 'bg-red-600'
                : n.type === 'success'
                ? 'bg-green-600'
                : 'bg-gray-800'
            }`}
          >
            {n.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  )
}