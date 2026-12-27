declare const NX: {load():Promise<string|null>; save(json:string):Promise<void>; on(fn:(m:{before:string|null; after:string})=>void):()=>void};
