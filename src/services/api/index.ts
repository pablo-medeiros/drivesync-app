import { URL } from "url";
import { notifyError } from "../notification.service";
import { getApiUrl } from "./apiClient";
import CompactModule from "./compact.module";
import DirectoriesModule from "./directories.module";
import DrivesModule from "./drives.module";
import FilesModule from "./files.module";
import SyncModule from "./sync.module";

export async function request<T>(input: RequestInfo | URL, init?: RequestInit, defaultValue?: T): Promise<T>{
  return fetch(input,init).then(res=>res.json()).then(res=>{
      if(res.status === 'error')throw new Error(res.message)
      return res.data;
    }).catch(err=>{
      notifyError(err.message);
      return defaultValue;
    })
}

export default class API implements Api.Instance{
  private __directoryModule: Api.DirectoriesModule;
  private __fileModule: Api.FilesModule;
  private __driveModule: Api.DrivesModule;
  private __syncModule: Api.SyncModule;
  private __compactModule: Api.CompactModule;

  constructor(readonly baseUrl = getApiUrl()){
    this.__directoryModule = new DirectoriesModule(this.baseUrl);
    this.__fileModule = new FilesModule(this.baseUrl);
    this.__driveModule = new DrivesModule(this.baseUrl);
    this.__syncModule = new SyncModule(this.baseUrl);
    this.__compactModule = new CompactModule(this.baseUrl);
  }

  eventSource(path: string): EventSource {
    return new EventSource(this.baseUrl+"/api/"+path);
  }

  async health(): Promise<boolean> {
    try{
      const response = await fetch(this.baseUrl+"/api/health",{
        signal: AbortSignal.timeout(1000)
      })
      return response.ok;
    }catch(err){
      console.error(err);
      return false; 
    }
  }

  async fakeTask(): Promise<Api.Task> {
    return request(`${this.baseUrl}/api/fake-task`, {
      method: "POST",
    });
  }

  listenProgress<T extends Api.Task>(taskId: string, update: (task: T) => void, end: () => void): () => void {
    const eventSource = new EventSource(`${this.baseUrl}/api/tasks/${taskId}`);
    
    eventSource.onmessage = (event) => {
      update(JSON.parse(event.data));
    };
    
    eventSource.onerror = () => {
      eventSource.close();
      end();
    };
    
    return () => eventSource.close();
  }

  directoryModule(): Api.DirectoriesModule {
    return this.__directoryModule;
  }
  fileModule(): Api.FilesModule {
    return this.__fileModule;
  }

  syncModule(): Api.SyncModule {
    return this.__syncModule;
  }

  driveModule(): Api.DrivesModule {
    return this.__driveModule;
  }

  compactModule(): Api.CompactModule {
    return this.__compactModule;
  }

}