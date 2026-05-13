import React, {useState, useMemo} from 'react';
import FileExplorerItem from './Item';

interface Props {
  selected: string|null,
  currentDir: Api.Directory,
  onMoveFile: (file: Api.File, target?: Api.Directory)=>void;
  onMoveDirectory: (directory: Api.Directory, target?: Api.Directory)=>void;
  onChangeDirOrder: (dir: Api.Directory,newIndex: number,updatedFolders: Api.Directory[])=>void,
  onChangeFileOrder: (file: Api.File,newIndex: number,updatedFiles: Api.File[])=>void,
  onSelect: (id: string|null)=>void;
  onOpenDirectory: (directory?: string)=>void;
  onDeleteDirectory: (directory: string)=>void;
  onDeleteFile: (file: string)=>void;
  onRenameDirectory: (directory: string, newName: string)=>void;
  onRenameFile: (file: string, newName: string)=>void;
}

const FileExplorer: React.FC<Props> = (
  {currentDir, selected, onMoveFile, onMoveDirectory, onChangeDirOrder, onChangeFileOrder, onSelect, onOpenDirectory, onDeleteDirectory, onDeleteFile, onRenameDirectory, onRenameFile}
) => {
  const [dragged, setDragged] = useState<UIItem|null>(null);

  const items: UIItem[] = useMemo(()=>{
    const folders = currentDir.folders.sort((a,b)=>a.orderIndex-b.orderIndex)
    .map(f=>({...f,type: "folder" as const}));
    const files = currentDir.files.sort((a,b)=>a.orderIndex-b.orderIndex)
    .map((f)=>({...f,type: "file" as const}));
    return [...folders,...files];
  },[currentDir])

  function moveItem<T extends {id: string, orderIndex: number}>(list: T[], index: number, direction: MoveDirection){
    const newIndex = direction==='up'?index-1:index+1;
    if(newIndex<0||newIndex>=list.length)return {updated: list, newIndex: index, item: null};
    const updated = [...list];
    const [item] = updated.splice(index,1);
    updated.splice(newIndex,0,item);
    return {updated: updated.map((item,i)=>({...item, orderIndex: i})),newIndex, item}
  }

  const move = (item: UIItem, direction: MoveDirection)=>{
    if(item.type === 'folder'){
      const index = currentDir.folders.findIndex((f)=> f.id===item.id);
      const {updated,newIndex,item: newItem} = moveItem(currentDir.folders, index, direction);
      if(newItem)onChangeDirOrder(newItem, newIndex, updated)
    }
    if(item.type === 'file'){
      const index = currentDir.files.findIndex((f)=> f.id===item.id);
      const {updated,newIndex,item: newItem} = moveItem(currentDir.files, index, direction);
      if(newItem)onChangeFileOrder(newItem, newIndex, updated)
    }
  }

  const handleDropOnFolder = (folder: Api.Directory) => {
    if (!dragged||dragged.id===folder.id) return;
    if(dragged.type==='file'){
      const file = currentDir.files.find(f=>f.id===dragged.id);
      if(!file)return;
      onMoveFile(file,folder.id==='return'?undefined:folder);
    }else {
      const directory = currentDir.folders.find(d=>d.id===dragged.id);
      if(!directory)return;
      onMoveDirectory(directory,folder.id==='return'?undefined:folder)
    }
    setDragged(null);
  }

  const handleOpen = (item: UIItem)=>{
    if(item.type!=='folder')return;
    const folder = currentDir.folders.find(d=>d.id === item.id);
    onOpenDirectory(folder?.id)
  }

  const handleDelete = (item: UIItem)=>{
    if(item.type==='file')onDeleteFile(item.id);
    else onDeleteDirectory(item.id);
  }

  const handleRename = (item: UIItem, newName: string)=>{
    for(const node of items){
      if(node.name===newName)return false;
    }
    if(item.type==='file')onRenameFile(item.id,newName);
    else onRenameDirectory(item.id,newName);
    return true;
  }
  
  return (
    <main>
     <div className="grid grid-cols-6 px-4 py-2 text-sm border-b border-gray-500 bg-gray-200 font-semibold">
        <div>#</div>
        <div>Nome</div>
        <div>Data</div>
        <div>Tipo</div>
        <div>Tamanho</div>
        <div></div>
      </div>

      <div className="flex-1 overflow-auto">
        {items.map((item, i) => {
          return (<FileExplorerItem
            key={item.id}
            item={item}
            selected={selected===item.id}
            dragged={!!dragged&&dragged.id===item.id}
            first={i===0||(items[i-1].type!==item.type)}
            last={i+1===items.length||(items[i+1].type!==item.type)}
            onClick={()=>onSelect(item.id)}
            onMove={(direction)=>move(item,direction)}
            onDragStart={()=>setDragged(item)}
            onDrop={()=>{if(item.type==='folder')handleDropOnFolder(item)}}
            onOpen={()=>handleOpen(item)}
            onDelete={()=>handleDelete(item)}
            onRename={(newName)=>handleRename(item,newName)}
          />)
        })}
      </div>
    </main>
  );
}

export default FileExplorer;