import { request } from ".";

export default class SyncModule implements Api.SyncModule {
  private moduleUrl = "/api/sync";
  private baseUrl: string;

  constructor(private apiUrl: string){
    this.baseUrl = this.apiUrl+this.moduleUrl;
  }
  async start(driveName: string, syncType: Api.SyncType): Promise<Api.DriveSyncTask> {
    return request(`${this.baseUrl}/start`,{
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({drive: driveName, type: syncType}),
    });
  }
  async loadFolder(absolutePath: string, parentId?: string): Promise<Api.LoadFolderTask> {
    return request(`${this.baseUrl}/load-folder`,{
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ absolutePath, parentId }),
    });
  }
}