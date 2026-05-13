import React, { Fragment, useMemo } from 'react';

type DirPath = {id: string, path: string, name: string, parent?: DirPath};

const PathNavigation: React.FC<{dir: Api.Directory|null, onOpen: (id: string)=>void}> = ({
  dir, onOpen
}) => {
  const paths = useMemo(()=>{
    if(dir?.id==='root')return [];
    let current: DirPath|null = dir as DirPath;
    const paths: DirPath[] = [];
    while(current!==null){
      paths.push(current);
      current=current.parent??null;
    }
    paths.push({id: 'root',name: '..', path: '/'})
    paths.reverse();
    return paths;
  },[dir])
  return (
    <div>
      {paths.map((path,i)=>(
        <Fragment key={path.id}>
          <span className={`${i>0?'px-2':''}`}>{i>0?'/':''}</span>
          <span 
            className='text-2xl underline cursor-pointer hover:text-gray-800 hover:delay-150 hover:transition-discrete'
            onClick={()=>onOpen(path.id)}
          >{path.name}</span>
        </Fragment>
      ))}
    </div>
  );
}

export default PathNavigation;