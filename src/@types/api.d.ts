
declare namespace Api {
  type Response<T> = 
  | { status: 'success', data: T } 
  | { status: 'error', message: string }

  interface Item {
    id: string,
    name: string,
    path: string,
    orderIndex: number,
    createdAt: string,
    updatedAt: string,
    parentId: string|null,
    parent?: Omit<Directory, 'files'>|null
  }

  interface File extends Item {
    diskName: string,
  }

  interface Directory extends Item{
    files: File[];
    folders: Directory[];
  }

  interface DirectoryTree extends Directory{
    folders: DirectoryTree[]
  }

  interface Drive {
    name: string;
    freeSize: number;
    totalSize: number;
    isDriveRunningApp: boolean;
  }
  
  interface Task {
    id: string;
    __name: string;
    progress: number;
    percent: number;
    total: number;
    error?: boolean;
    done?: boolean;
  };

  interface DriveSyncTask extends Task {
    step: string;
    message: string
  }

  interface LoadFolderTask extends Task {
    step: string;
    message: string
  }

  interface UnZipTask extends Task {
    step: string;
    message: string
  }

  interface ZipTask extends Task {
    step: string;
    message: string
    downloadId: string|null;
  }

  type DirectoryCreate = {
    name: string;
    parentId?: string
  }
  
  type SyncType = 'in-folder' | 'all-root'

  interface DirectoriesModule {
    create(data: DirectoryCreate): Promise<Directory>
    view(id: string): Promise<Directory>
    all(): Promise<Directory[]>
    listRoot(): Promise<Directory[]>
    rename(id: string, newName: string): Promise<Directory>
    orderIndex(id: string, newIndex: number): Promise<Directory>
    move(id: string, targetId?: string): Promise<Directory>
    delete(id: string): Promise<Directory>
    copy(id: string, newNameOfCopy: string): Promise<Directory>
  }

  interface FilesModule {
    create(id: string|null,data: FormData): Promise<File[]>
    view(id: string): Promise<File>
    listRoot(): Promise<File[]>
    rename(id: string, newName: string): Promise<File>
    orderIndex(id: string, newIndex: number): Promise<File>
    move(id: string, targetId?: string): Promise<File>
    delete(id: string): Promise<File>
    copy(id: string, newNameOfCopy: string): Promise<File>
  }

  interface DrivesModule {
    list(): Promise<Drive[]>
  }

  interface SyncModule {
    start(driveName: string, syncType: SyncType): Promise<DriveSyncTask>
  }

  interface CompactModule {
    unZip(form: FormData, parentId?: string): Promise<UnZipTask>
    zip(parentId?: string): Promise<ZipTask>
    zipDownload(id: string): Promise<void>
  }

  interface Instance {
    directoryModule(): DirectoriesModule;
    fileModule(): FilesModule;
    driveModule(): DrivesModule;
    syncModule(): SyncModule;
    compactModule(): CompactModule;

    health(): Promise<boolean>;
    eventSource(path: string): EventSource;
    fakeTask(): Promise<Task>;
    baseUrl: string;
    // listenProgress<T extends Task>(taskId: string, update: (task: T)=>void, end: ()=>void): ()=>void;
  }
  
}