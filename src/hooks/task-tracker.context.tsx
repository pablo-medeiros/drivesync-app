import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAPI } from "./api.context";

// export interface Task {
//   __name: string;
//   progress: number;
//   percent: number;
//   total: number;
//   step?: string;
//   message?: string;
// }

interface TaskState<T extends Api.Task = Api.Task> {
  id: string;
  data?: T;
}

interface TaskListener<T extends Api.Task = Api.Task> {
  update?: (task: T) => void;
  end?: (task: T) => void;
}

interface TaskContextType {
  tasks: TaskState[];
  addTask: <T extends Api.Task = Api.Task>(id: string, listener?: TaskListener<T>) => void;
  removeTask: (id: string) => void;
  listen: <T extends Api.Task>(id: string, listener: TaskListener<T>) => void;
  listenFromName: <T extends Api.Task>(name: string, listener: TaskListener<T>) => void;
}

const TaskContext = createContext<TaskContextType>({} as any);

export const useTasks = () => useContext(TaskContext);

export const TaskProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [tasks, setTasks] = useState<TaskState[]>([]);
  const [listeners, setListeners] = useState<Record<string, TaskListener[]>>({});
  const sources = useRef<Record<string, EventSource>>({});
  const { api } = useAPI();

  useEffect(() => {
    const stored = localStorage.getItem("tasks");
    if (stored&&stored.length) {
      const parsed: TaskState[] = JSON.parse(stored);
      setTasks(parsed);
      parsed.forEach((t) => connect(t.id));
      const newListeners: Record<string, TaskListener[]> = {};
      parsed.forEach((t) => {
        newListeners[t.id] = [];
      });
      setListeners(newListeners);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const newListeners: Record<string, TaskListener[]> = {...listeners};
    let hasChanges = false;
    for(const task of tasks){
      if(task.data?.done){
        const taskListeners = listeners[task.id] || [];
        taskListeners.forEach((listener) => listener.end && listener.end(task.data!));
        delete newListeners[task.id];
        hasChanges = true;
      }
    }
    if(hasChanges){
      setListeners(newListeners);
    }
  }, [tasks, listeners]);


  const saveTasks = (tasks: TaskState[])=>{
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  const connect = (id: string) => {
    if (sources.current[id]) return;

    const es = api.eventSource(`progress/${id}`);

    es.addEventListener("update", (event: MessageEvent) => {
      const data: Api.Task = JSON.parse(event.data);
      
      const taskListeners = listeners[id] || [];
      taskListeners.forEach((listener) => listener.update && listener.update(data));
      if(data.done){
        taskListeners.forEach((listener) => listener.end && listener.end(data));
      }
      setTasks((prev) =>{
        const newTasks = prev.map((t) => (t.id === id ? { ...t, data } : t))
        saveTasks(newTasks)
        return newTasks;
      });
    });

    es.onerror = () => {
      setTimeout(()=>{
       cleanup(id); 
      }, 5000)
    };

    sources.current[id] = es;
  };

  const cleanup = (id: string) => {
    const es = sources.current[id];
    if (es) {
      es.close();
      delete sources.current[id];
      setListeners((prev) => {
        const newListeners = { ...prev };
        delete newListeners[id];
        return newListeners;
      });
    }

    setTasks((prev) => {
      const newTasks = prev.filter((t) => t.id !== id);
      saveTasks(newTasks)
      return newTasks;
    });
  };

  const addTask = <T extends Api.Task = Api.Task>(id: string, listener?: TaskListener<T>) => {
    setTasks((prev) => {
      if (prev.find((t) => t.id === id)) return prev;
      const newTasks = [...prev, { id }];
      saveTasks(newTasks)
      return newTasks;
    });
    setListeners((prev) => {      
      const taskListeners = prev[id] || [];
      return { ...prev, [id]: listener ? [...taskListeners, listener as TaskListener<Api.Task>] : taskListeners };
    });
    
    connect(id);
  };

  const removeTask = (id: string) => {
    cleanup(id);
  };

  const listen = <T extends Api.Task>(id: string, listener: TaskListener<T>) => {
    setListeners((prev) => {
      const taskListeners = prev[id] || [];
      return { ...prev, [id]: [...taskListeners, listener as TaskListener<Api.Task>] };
    });
  };

  const listenFromName = <T extends Api.Task>(name: string, listener: TaskListener<T>) => {
    const all = tasks.filter(t=>t.data?.__name===name);
    all.forEach((task) => listen(task.id, listener));
  };


  return (
    <TaskContext.Provider value={{ tasks, addTask, removeTask, listen, listenFromName }}>
      {children}

      <div className="fixed bottom-4 right-4 flex flex-col gap-2 w-80 shadow-lg">
        {tasks.map((task) => (
          <div key={task.id} className="bg-gray-300 p-3 rounded shadow">
            <div className="text-sm font-bold">
              {task.data?.__name || "Processando..."}
            </div>

            <div className="text-xs text-gray-700">
              {(task.data as any)?.step || (task.data as any)?.message}
            </div>

            <div className="w-full bg-gray-700 h-2 rounded mt-2">
              <div
                className="bg-green-500 h-2 rounded"
                style={{ width: `${task.data?.percent || 0}%` }}
              />
            </div>

            <div className="text-xs mt-1 text-right">
              {task.data?.percent || 0}%
            </div>
          </div>
        ))}
      </div>
    </TaskContext.Provider>
  );
};
