import { request } from ".";

export default class FilesModule implements Api.FilesModule {
  private moduleUrl = "/api/files";
  private baseUrl: string;

  constructor(private apiUrl: string){
    this.baseUrl = this.apiUrl+this.moduleUrl;
  }

  async create(id: string|null, data: FormData): Promise<Api.File[]> {
    return request(`${this.baseUrl}${id?'/'+id:''}`, {
      method: "POST",
      body: data,
    },[]);
  }

  async view(id: string): Promise<Api.File> {
    return request(`${this.baseUrl}/${id}`);
  }

  async listRoot(): Promise<Api.File[]> {
    return request(`${this.baseUrl}`,undefined,[]);
  }

  async rename(id: string, newName: string): Promise<Api.File> {
    return request(`${this.baseUrl}/${id}/rename`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
  }

  async orderIndex(id: string, newIndex: number): Promise<Api.File> {
    return request(`${this.baseUrl}/${id}/order`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ index: newIndex }),
    });
  }

  async move(id: string, targetId?: string): Promise<Api.File> {
    return request(`${this.baseUrl}/${id}/to${targetId?'/'+targetId:''}`, {
      method: "POST",
    });
  }

  async delete(id: string): Promise<Api.File> {
    return request(`${this.baseUrl}/${id}`, { method: "DELETE" });
  }

  async copy(id: string, newNameOfCopy: string): Promise<Api.File> {
    return request(`${this.baseUrl}/${id}/copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newName: newNameOfCopy }),
    });
  }
}