import React, { useEffect, useState } from 'react';
import { FaTerminal } from 'react-icons/fa';
import { useAPI } from '../../hooks/api.context';
import { BaseModalProps } from '../../hooks/modal.context';
import { useTasks } from '../../hooks/task-tracker.context';

export interface SyncModalProps{

}

const SyncModal: React.FC<SyncModalProps & BaseModalProps> = (props) => {
  const {api} = useAPI();
  const {addTask} = useTasks();
  const [drives, setDrives] = useState<Api.Drive[]>([]);
  const [driveSelected, setDriveSelected] = useState<string|undefined>();
  const [typeSelected, setTypeSelected] = useState<Api.SyncType>("in-folder");

  useEffect(()=>{
    api.driveModule().list().then(drives =>{
      setDrives(drives);
      if(drives.length)setDriveSelected(drives[0].name)
    });
  },[api])

  const formatSize = (size: number)=>{
    if(size>=1073741824){
      return (size/1073741824).toFixed(1).replace(".0","")+"GB"
    }
    if(size>=1048576){
      return (size/1048576).toFixed(1).replace(".0","")+"MB"
    }
    if(size>=1024){
      return (size/1024).toFixed(1).replace(".0","")+"KB"
    }
    return `${size}B`
  }

  const executable = !!driveSelected && !!typeSelected;

  const handleExecute = ()=>{
    if(!executable)return;
    api.syncModule().start(driveSelected,typeSelected).then(task=>{
      console.log(task);
      addTask(task.id);
    })
    props.close();
  }

  return (
    <div
      className='size-full flex flex-col justify-between'
    >
      <div className='overflow-auto'>
        <label htmlFor='drive-select' className="block mb-2.5 text-sm font-medium text-heading">Drive</label>
        <select id="drive-select" value={driveSelected} onChange={(e)=>setDriveSelected(e.currentTarget.value)} className="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body">
          {drives.map(drive=>(
            <option key={drive.name} className={`${drive.isDriveRunningApp?'text-gray-400':''}`} value={drive.name}>{drive.name} ({formatSize(drive.freeSize)} / {formatSize(drive.totalSize)})</option>
          ))}
        </select>
        <label htmlFor="sync-type" className="block mb-2.5 text-sm font-medium text-heading my-4">Tipo de sincronização</label>
        <select id="sync-type" value={typeSelected} onChange={(e)=>setTypeSelected(e.currentTarget.value as any)} className="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body">
          <option value="all-root">Tudo na raiz</option>
          <option value="in-folder">Organizado</option>
        </select>
      </div>
      <div className='flex justify-end mb-0'>
        <button className={`px-3 py-1 rounded ${executable?"bg-blue-600 hover:bg-blue-500":"bg-gray-600 hover:bg-gray-500"} text-white cursor-pointer flex items-center gap-2`} onClick={handleExecute}>
          <FaTerminal size={15}/>
          Executar
        </button>
      </div>
    </div>
  );
}

export default SyncModal;