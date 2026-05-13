import React from 'react';
import { FaCloudUploadAlt, FaFolderOpen, FaFolderPlus, FaSyncAlt, FaTools } from 'react-icons/fa';
import { MdFolderZip, MdOutlineDownload, MdOutlineUpload } from 'react-icons/md';
import { TbZip } from 'react-icons/tb';
import { useModal } from '../../hooks/modal.context';
import PathNavigation from '../PathNavigation';

// import { Container } from './styles';
interface Props {
  selected: string | null,
  currentDir: Api.Directory | null,
  onOpen: (id: string)=>void,
  onNewFolder: (newName: string)=>void,
  onUpload: (form: FormData)=>void,
  onUploadZip: (form: FormData)=>void,
  onDownloadZip: ()=>void,
}
const Header: React.FC<Props> = ({selected,currentDir, onOpen, onNewFolder, onUpload, onUploadZip, onDownloadZip}) => {
  const {open} = useModal();
  const getNewFolderName = ()=>{
    if(!currentDir)return null;
    let prefix = 'Nova pasta';
    const occurrence = currentDir.folders.filter(f=>f.name.startsWith(prefix))
    if(!occurrence.find(f=>f.name===prefix))return prefix;
    let i = 1;
    while(true){
      let newName = `${prefix} ${i++}`;
      if(!occurrence.find(f=>f.name===newName))return newName;
    }
  }

  const handleNewFolder = ()=>{
    const newName = getNewFolderName();
    if(!newName)return;
    onNewFolder(newName);
  }

  const handleUpload = ()=>{
    const input: HTMLInputElement = document.createElement('input');
    input.type = 'file'
    input.multiple = true;
    input.addEventListener('change', function(e){
      const files = input.files;
      if(!files||files.length<1)return;
      const form = new FormData();
      for(let i = 0; i < files.length; i++){
        const file = files[i];
        form.append("files", file)
      }
      onUpload(form);
    })
    input.click();
  }

  const handleUploadZip = ()=>{
    const input: HTMLInputElement = document.createElement('input');
    input.type = 'file'
    input.accept = '.zip';
    input.multiple = false;
    input.addEventListener('change', function(e){
      const files = input.files;
      if(!files||files.length<1)return;
      const form = new FormData();
      form.append("files", files[0]);
      onUploadZip(form);
    })
    input.click();
  }

  const handleSettings = ()=>{
    open('settings',{})
  }

  const handleLoadFolder = ()=>{
    open('load-folder',{})
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
      <PathNavigation
        dir={currentDir}
        onOpen={onOpen}
      />

      <div className="flex gap-2">
        <button title='Configurações' className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center gap-2" onClick={handleSettings}>
          <FaTools size={20}/>
        </button>
        <button title="Carregar zip" className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center" onClick={handleUploadZip}>
          <TbZip size={20}/><MdOutlineUpload size={16}/>
        </button>
        <button title="Baixar essa pasta" className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center" onClick={onDownloadZip}>
          <TbZip size={20}/><MdOutlineDownload size={16}/>
        </button>
        <button title="Carregar do disco" className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center gap-2" onClick={handleLoadFolder}>
          <FaFolderOpen size={20}/>
        </button>
        <button title="Nova Pasta" className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center gap-2" onClick={handleNewFolder}>
          <FaFolderPlus size={20}/>
        </button>
        <button title="Carregar arquivo" className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center gap-2" onClick={handleUpload}>
          <FaCloudUploadAlt size={20}/>
        </button>
        <button title="Sincronizar" className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white cursor-pointer flex items-center gap-2" onClick={()=>open('sync',{})}>
          <FaSyncAlt size={20}/>
        </button>

      </div>
    </div>
  );
}

export default Header;