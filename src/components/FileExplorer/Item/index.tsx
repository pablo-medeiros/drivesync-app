import React, { useState } from 'react';
import {FaAngleUp, FaAngleDown, FaRegTrashAlt, FaPen} from 'react-icons/fa'

interface Props {
  item: UIItem,
  selected: boolean;
  dragged?: boolean;
  first: boolean
  last: boolean;
  onClick: ()=>void;
  onDragStart: ()=>void;
  onDrop: ()=>void;
  onMove: (direction: MoveDirection)=>void;
  onOpen: ()=>void;
  onDelete: ()=>void;
  onRename: (newName: string)=>boolean;
}
const FileExplorerItem: React.FC<Props> = ({item, selected, dragged, first, last, onClick, onMove, onDragStart, onDrop, onOpen, onDelete, onRename}) => {
  const [name, setName] = useState(item.name);
  const [editName, setEditName] = useState(false);

  function rename(){
    if(onRename(name)){
      setName(name);
    }else {
      setName(item.name)
    }
    setEditName(false);
  }

  return (
    <div
      key={item.id}
      onDoubleClick={()=>{
        if(item.type==='folder')onOpen();
      }}
      draggable
      onDragStart={onDragStart}
      onDragOver={(e)=>{
        if(item.type==='folder')e.preventDefault();
      }}
      onDrop={onDrop}
      onClick={onClick}
      className={`grid grid-cols-6 px-4 py-2 text-sm items-center border-b border-gray-800 cursor-pointer
        ${
          selected
            ? "bg-blue-300"
            : "hover:bg-blue-100"
        }
        ${
          dragged
            ? 'hover:ring-2 hover:ring-green-500'
            : ''
        }
        `
      }
    >
      <div className="flex items-center justify-between gap-2 pr-10">
        {item.orderIndex+1}
        <span>{item.type === "folder" ? "📁" : "📄"}</span>
      </div>
      <div>
        {editName?(
          <input className='border-b-2 px-2 py-1 hover:border-none focus:border-none' type='text' autoFocus={true} defaultValue={name} onChange={(e)=>{
            setName(e.currentTarget.value);
          }} onDoubleClick={(e)=>{
            e.stopPropagation();
          }} onBlur={rename} onKeyPress={(e)=>{
            if(e.key.toLowerCase()==='enter')rename();
          }}/>
        ):(
          <span>{name}</span>
        )}
      </div>

      <div>{new Date(item.createdAt).toLocaleString()}</div>
      <div>{item.type === "folder" ? "Pasta" : "Arquivo"}</div>
      <div>--</div>

      <div className="flex gap-1 justify-end">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setEditName(true);
          }}
          className={`px-1.5 py-1 bg-blue-700 rounded hover:bg-blue-600 text-white cursor-pointer`}
        >
          <FaPen size={16}/>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if(window.confirm("Ação não poderá ser desfeita")){
              onDelete();
            }
          }}
          className={`px-1.5 py-1 bg-red-700 rounded hover:bg-red-500 text-white cursor-pointer`}
        >
          <FaRegTrashAlt size={16}/>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if(!first)onMove("up");
          }}
          className={`px-1.5 py-1 bg-blue-700 rounded hover:bg-blue-600 text-white ${!first?'cursor-pointer':'cursor-not-allowed opacity-30'}`}
        >
          <FaAngleUp size={16}/>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if(!last)onMove("down");
          }}
          className={`px-1.5 py-1 bg-blue-700 rounded hover:bg-blue-600 text-white ${!last?'cursor-pointer':'cursor-not-allowed opacity-30'}`}
        >
          <FaAngleDown size={16}/> 
        </button>
      </div>
    </div>
  );
}

export default FileExplorerItem;