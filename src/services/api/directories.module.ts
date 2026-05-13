import { request } from ".";

export default class DirectoriesModule implements Api.DirectoriesModule {
  private moduleUrl = "/api/directories";
  private baseUrl: string;

  constructor(private apiUrl: string){
    this.baseUrl = this.apiUrl+this.moduleUrl;
  }

  async create(data: Api.DirectoryCreate): Promise<Api.Directory> {
    return request(`${this.baseUrl}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
  }

  async view(id: string): Promise<Api.Directory> {
    return request(`${this.baseUrl}/${id}`);
  }

  async all(): Promise<Api.Directory[]> {
    return request(`${this.baseUrl}/all`,undefined,[]);
  }

  async listRoot(): Promise<Api.Directory[]> {
    return request(`${this.baseUrl}`,undefined,[]);
  }

  async rename(id: string, newName: string): Promise<Api.Directory> {
    return request(`${this.baseUrl}/${id}/rename`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
  }

  async orderIndex(id: string, newIndex: number): Promise<Api.Directory> {
    return request(`${this.baseUrl}/${id}/order`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ index: newIndex }),
    });
  }

  async move(id: string, targetId?: string): Promise<Api.Directory> {
    return request(`${this.baseUrl}/${id}/to${targetId?'/'+targetId:''}`, {
      method: "POST",
    });
  }

  async delete(id: string): Promise<Api.Directory> {
    return request(`${this.baseUrl}/${id}`, { method: "DELETE" });
  }

  async copy(id: string, newNameOfCopy: string): Promise<Api.Directory> {
    return request(`${this.baseUrl}/${id}/copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newName: newNameOfCopy }),
    });
  }
}