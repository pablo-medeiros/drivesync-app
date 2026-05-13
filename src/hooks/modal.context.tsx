import React, { createContext, useState, useContext, useEffect } from 'react'
import LoadFolderModal, { LoadFolderModalProps } from '../modal/LoadFolderModal'
import SettingsModal, { SettingsModalProps } from '../modal/SettingsModal'
import SyncModal, { SyncModalProps } from '../modal/SyncModal'

const modals = {
  sync: SyncModal,
  settings: SettingsModal,
  'load-folder': LoadFolderModal
}

type ModalKey = keyof typeof modals

type ModalPropsMap = {
  sync: SyncModalProps,
  settings: SettingsModalProps,
  'load-folder': LoadFolderModalProps
}

export interface BaseModalProps {
  close: ()=>void
}

interface ModalContextType {
  open: <T extends ModalKey>(
    modal: T,
    props?: ModalPropsMap[T]
  ) => void
  close: () => void
}

const ModalContext = createContext<ModalContextType>({} as any)

export const useModal = () => useContext(ModalContext)

export const ModalContextProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [modalKey, setModalKey] = useState<ModalKey | null>(null)
  const [modalProps, setModalProps] = useState<any>(null)

  const open: ModalContextType['open'] = (key, props) => {
    setModalKey(key)
    setModalProps(props || {})
  }

  const close = () => {
    setModalKey(null)
    setModalProps(null)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close()
      }
    }

    if (modalKey) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }else {
      document.body.style.overflow = ''
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [modalKey])

  const CurrentModal = modalKey ? modals[modalKey] : null

  return (
    <ModalContext.Provider value={{ open, close }}>
      {children}

      {CurrentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={close}>
          <div className="bg-gray-100 p-6 rounded shadow-lg w-[90%] md:w-[50%] h-[80%] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <CurrentModal {...modalProps} close={close} />
          </div>
        </div>
      )}
    </ModalContext.Provider>
  )
}