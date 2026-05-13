import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ApiContextProvider } from './hooks/api.context';
import { ModalContextProvider } from './hooks/modal.context';
import { NotificationProvider } from './hooks/notification.context';
import { TaskProvider } from './hooks/task-tracker.context';
import './index.css';
import { setApiUrl } from './services/api/apiClient';

export async function initApi(): Promise<void> {
  return new Promise((resolve) => {
    if ((window as any).electronAPI) {
      (window as any).electronAPI.onApiUrl((url: string) => {
        setApiUrl(url);
        resolve();
      });
    } else {
      setApiUrl(process.env.REACT_APP_API_URL!);
      resolve();
    }
  });
}

initApi().then(()=>{
  ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement
  ).render(
    <React.StrictMode>
      <NotificationProvider>
        <ApiContextProvider>
          <TaskProvider>
            <ModalContextProvider>
              <App/>
            </ModalContextProvider>
          </TaskProvider>
        </ApiContextProvider>
      </NotificationProvider>
    </React.StrictMode>
  );
});