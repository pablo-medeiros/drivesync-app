import React, { useEffect, useState } from 'react';
import { FaTerminal } from 'react-icons/fa';
import { useAPI } from '../../hooks/api.context';
import { BaseModalProps } from '../../hooks/modal.context';
import { useNotification } from '../../hooks/notification.context';

export interface LoadFolderModalProps{

}

const LoadFolderModal: React.FC<LoadFolderModalProps & BaseModalProps> = (props) => {
  const {api, changeAPI} = useAPI();
  const {notify} = useNotification();
  const [_drives, setDrives] = useState<Api.Drive[]>([]);

  const [apiUrl, setApiUrl] = useState<string>(api.baseUrl);
  const [loadFolderPath, setLoadFolderPath] = useState<string>('');
  
  useEffect(()=>{
    api.driveModule().list().then(drives =>{
      setDrives(drives);
      if(drives&&drives.length){
        const currentPath = drives.find(d=>d.isDriveRunningApp);
        setLoadFolderPath((currentPath??drives[0]).name);
      }
    });
  },[api])


  const handleChangeApi = ()=>{
    const oldUrl = api.baseUrl;
    const newApi = changeAPI(apiUrl);
    newApi.health().then((b)=>{
      if(!b){
        changeAPI(oldUrl)
        setApiUrl(oldUrl)
        notify({message: 'Não foi possível se conectar a api!', type: 'error'})
      }else {
        notify({message: 'Conectado!', type: 'success'})
      }
    })
  }

  return (
    <div
      className='size-full flex flex-col justify-between'
    >
     
      <div>
        <label htmlFor='load-folder-path' className="block mb-2.5 text-sm font-medium text-heading">Carregar uma pasta (cria a pasta, subpastas e arquivos)</label>
        <input id="load-folder-path" type="text" value={loadFolderPath} onChange={(e)=>setLoadFolderPath(e.currentTarget.value)} className="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body"/>
        <button className={`px-3 py-1 my-2.5 ml-auto rounded ${api.baseUrl!==apiUrl?"bg-blue-600 hover:bg-blue-500":"bg-gray-600 hover:bg-gray-500"} text-white cursor-pointer flex items-center gap-2`} onClick={handleChangeApi}>
          <FaTerminal size={15}/>
          Executar
        </button>
      </div>
    </div>
  );
}

export default LoadFolderModal;