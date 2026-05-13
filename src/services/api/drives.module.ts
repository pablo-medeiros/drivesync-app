import { request } from ".";

export default class DrivesModule implements Api.DrivesModule {
  private moduleUrl = "/api/drives";
  private baseUrl: string;

  constructor(private apiUrl: string){
    this.baseUrl = this.apiUrl+this.moduleUrl;
  }
  async list(): Promise<Api.Drive[]> {
    return await request(`${this.baseUrl}`,undefined,[]);
  }

  
}