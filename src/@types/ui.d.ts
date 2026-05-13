type UIItem = 
  | (Api.Directory & { type: "folder"})
  | (Api.File & { type: "file"});

type MoveDirection = 'up'|'down';