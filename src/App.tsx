import React, {useState, useEffect, useCallback} from 'react';
import FileExplorer from './components/FileExplorer';
import Header from './components/Header';
import { useAPI } from './hooks/api.context';
import { useNotification } from './hooks/notification.context';
import { useTasks } from './hooks/task-tracker.context';
import { setNotify } from './services/notification.service';

function createRoot(folders: Api.Directory[], files: Api.File[]){
  return {
    id: 'root',
    name: 'Root',
    createdAt: '',
    updatedAt: '',
    orderIndex: -1,
    parentId: null,
    path: '/',
    parent: null,
    folders: folders,
    files: files
  }
}

async function searchRoot(api: Api.Instance){
  let folders: Api.Directory[];
  let files: Api.File[];
  try{
    folders = await api.directoryModule().listRoot();
  }catch(err){
    console.error(err);
    folders = [];
  }
  try{
    files = await api.fileModule().listRoot();
  }catch(err){
    console.error(err);
    files = [];
  }
  return createRoot(folders, files);
}

const App: React.FC = () => {
  const {api} = useAPI();
  const {notify} = useNotification();
  const tasks = useTasks();
  const [selected, setSelected] = useState<string|null>(null);
  const [opened, setOpened] = useState<string>('root');
  const [currentDir,setCurrentDir] = useState<Api.Directory|null>(null);
  const load = useCallback(async(id: string)=>{
    if(id!=='root'){
      try{
        const response = await api.directoryModule().view(id);
        setCurrentDir(response)
      }catch(err){
        setOpened('root');
        console.error(err);
      }
    }else {
      setCurrentDir(await searchRoot(api))
    }
  }, [api])
  useEffect(()=>{
    if(opened===currentDir?.id)return;
    if(!api)return;
    api.health().then(async health=>{
      if(!health)return;
      load(opened)
    })
  },[opened, currentDir, api, load])
  useEffect(()=>{
    setNotify((message,type)=>notify({message,type}));
  },[notify])
  useEffect(()=>{
    tasks.listenFromName('zip', {
      end: (data)=>{
        if(!data.error){
          api.compactModule().zipDownload(data.id);
        }
      }
    })
   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  function handleChangeDirOrder(dir: Api.Directory, newIndex: number, updatedFolders: Api.Directory[]){
    if(currentDir){
      setCurrentDir({...currentDir, folders: updatedFolders})
      api.directoryModule().orderIndex(dir.id,newIndex).catch(err=>{
        console.error(err);
        load(opened)
      })
    }
  }

  function handleChangeFileOrder(file: Api.File, newIndex: number, updatedFiles: Api.File[]){
    if(currentDir){
      setCurrentDir({...currentDir, files: updatedFiles})
      api.fileModule().orderIndex(file.id,newIndex).catch(err=>{
        console.error(err);
        load(opened)
      })
    }
  }

  function handleMoveFile(file: Api.File, target?: Api.Directory){
    if(!currentDir)return;
    const copy = {...currentDir, files: [...currentDir.files]};
    const files = currentDir.files.filter(f=>f.id!==file.id);
    setCurrentDir({...currentDir,
      files
    })
    api.fileModule().move(file.id, target?.id).catch(err=>{
      console.error(err);
      setCurrentDir(copy);
    })
  }

  function handleMoveDirectory(directory: Api.Directory, target?: Api.Directory){
    if(!currentDir)return;
    const copy = {...currentDir, folders: [...currentDir.folders]};
    const folders = currentDir.folders.filter(d=>d.id!==directory.id);
    setCurrentDir({...currentDir,
      folders
    })
    api.directoryModule().move(directory.id, target?.id).catch(err=>{
      console.error(err);
      setCurrentDir(copy);
    })
  }

  function handleOpenDirectory(directory?: string){
    setOpened(directory??'root')
  }

  function handleNewFolder(newName: string) {
    if(!currentDir)return;
    api.directoryModule().create({name: newName, parentId: currentDir.id==='root'?undefined:currentDir.id}).then(res=>{
      setCurrentDir({
        ...currentDir,
        folders: [...currentDir.folders,res]
      })
    }).catch(console.error);
  }

  function handleUpload(form: FormData){
    if(!currentDir)return;
    const parentId = currentDir.id==='root'?null:currentDir.id;
    api.fileModule().create(parentId, form).then(()=>{
      load(opened)
    });
  }
  
  function handleDeleteDirectory(directory: string){
    if(currentDir){
      const copy = currentDir.folders;
      setCurrentDir({
        ...currentDir,
        folders: copy.filter(d=>d.id!==directory)
      })
      api.directoryModule().delete(directory).catch((err)=>{
        console.error(err);
        setCurrentDir({
          ...currentDir,
          folders: copy
        })
      })
    }
  }

  function handleDeleteFile(file: string){
    if(currentDir){
      const copy = currentDir.files;
      setCurrentDir({
        ...currentDir,
        files: copy.filter(d=>d.id!==file)
      })
      api.fileModule().delete(file).catch((err)=>{
        console.error(err);
        setCurrentDir({
          ...currentDir,
          files: copy
        })
      })
    }
  }
  
  function handleRenameDirectory(directory: string, newName: string){
    if(currentDir){
      const current = currentDir.folders.find(d=>d.id===directory);
      if(!current)return;
      const oldName = current.name;
      current.name=newName;
      setCurrentDir({...currentDir})
      api.directoryModule().rename(directory, newName).catch((err)=>{
        console.error(err);
        current.name = oldName
        setCurrentDir({...currentDir})
      })
    }
  }
  
  function handleRenameFile(file: string, newName: string){
    if(currentDir){
      const current = currentDir.files.find(d=>d.id===file);
      if(!current)return;
      const oldName = current.name;
      current.name=newName;
      setCurrentDir({...currentDir})
      api.fileModule().rename(file, newName).catch((err)=>{
        console.error(err);
        current.name = oldName
        setCurrentDir({...currentDir})
      })
    }
  }

  function handleDownloadZip(){
    if(!currentDir)return;
    const parentId = currentDir.id==='root'?undefined:currentDir.id;
    api.compactModule().zip(parentId).then(task=>{
      tasks.addTask<Api.ZipTask>(task.id, {
        end: (data)=>{
          if(!data.error){
            api.compactModule().zipDownload(data.downloadId??'');
          }
        }
      });
    }).catch(err=>{
      console.error(err);
      notify({message: 'Erro ao compactar!', type: 'error'})
    });
  }

  function handleUploadZip(form: FormData){
    if(!currentDir)return;
    const parentId = currentDir.id==='root'?undefined:currentDir.id;
    api.compactModule().unZip(form, parentId).then(task=>{
      tasks.addTask(task.id)
      tasks.listen(task.id, {
        end: (data)=>{
          if(!data.error){
            load(opened);
            notify({message: 'Arquivo zip extraído com sucesso!', type: 'success'})
          }
        }
      })
    }).catch(err=>{
      console.error(err);
      notify({message: 'Erro ao enviar arquivo zip!', type: 'error'})
    });
  }

  return (
    <div className='h-screen flex flex-col bg-gray-100 text-black'>
      <Header 
        selected={selected}
        currentDir={currentDir}
        onOpen={handleOpenDirectory}
        onNewFolder={handleNewFolder}
        onUpload={handleUpload}
        onDownloadZip={handleDownloadZip}
        onUploadZip={handleUploadZip}
      />
      {currentDir&&<FileExplorer
        currentDir={currentDir}
        selected={selected}
        onSelect={setSelected}
        onChangeDirOrder={handleChangeDirOrder}
        onChangeFileOrder={handleChangeFileOrder}
        onMoveFile={handleMoveFile}
        onMoveDirectory={handleMoveDirectory}
        onOpenDirectory={handleOpenDirectory}
        onDeleteDirectory={handleDeleteDirectory}
        onDeleteFile={handleDeleteFile}
        onRenameDirectory={handleRenameDirectory}
        onRenameFile={handleRenameFile}
      />}
    </div>
  );
}

export default App;