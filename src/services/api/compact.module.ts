import { request } from ".";

export default class CompactModule implements Api.CompactModule {
  private moduleUrl = "/api/compact";
  private baseUrl: string;

  constructor(private apiUrl: string){
    this.baseUrl = this.apiUrl+this.moduleUrl;
  }
  async unZip(form: FormData, parentId?: string): Promise<Api.UnZipTask> {
    return request(`${this.baseUrl}/un-zip/${parentId??''}`,{
      method: 'POST',
      body: form,
    });
  }

  async zip(parentId?: string): Promise<Api.ZipTask> {
    return request(`${this.baseUrl}/zip/${parentId??''}`,{
      method: 'GET',
    });
  }

  async zipDownload(id: string): Promise<void> {
    const link = document.createElement('a');
    link.href = `${this.baseUrl}/zip?id=${id}`;
    link.download = id+'.zip';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}