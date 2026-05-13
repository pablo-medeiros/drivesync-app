import React,{createContext, useState, useContext} from 'react';
import API from '../services/api';
import { getApiUrl } from '../services/api/apiClient';
interface APIContext {
  api: Api.Instance,
  changeAPI: (newBaseUrl: string)=>Api.Instance
}
const ApiContext = createContext<APIContext>({} as any);

export const useAPI = ()=>{
  return useContext(ApiContext);
}

export const ApiContextProvider: React.FC<React.PropsWithChildren> = ({children})=>{
  const [api, setApi] = useState(new API(getApiUrl()));
  
  function handleChangeAPI(newBaseUrl: string){
    const api = new API(newBaseUrl);
    setApi(api);
    return api;
  }

  return (
    <ApiContext.Provider value={{api,changeAPI:handleChangeAPI}}>{children}</ApiContext.Provider>
  )
}