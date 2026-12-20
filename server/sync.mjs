export function scan(root,fs,ignore){
 const files=new Map();
 function walk(dir){
  for(const entry of fs.readdirSync(root+'/'+dir,{withFileTypes:true})){
   const p=dir+entry.name;
   if(ignore(p))continue;
   if(entry.isDirectory())walk(p+'/');
   else if(entry.isFile()){
    const name=root+'/'+p;
    if(fs.statSync(name).size>200000){files.set(p,null);continue;}
    const bytes=fs.readFileSync(name);
    if(bytes.includes(0)||!Buffer.from(bytes.toString()).equals(bytes)){files.set(p,null);continue;}
    files.set(p,bytes.toString());
   }
  }
 }
 walk('');
 return files;
}
export function ignore(p){
 return /(^|\/)(\.git|\.github\/workflows|\.env[^/]*|node_modules|dist|build|coverage|\.next|\.expo|\.venv|venv|__pycache__|\.aws|\.ssh|id_rsa|credentials|.*\.(key|pem|p12|pyc))(\/|$)/i.test(p);
}
export function delta(base,current){
 const edits=[];
 for(const [path,content] of current)if(content!==null&&base.get(path)!==null&&base.get(path)!==content)edits.push({path,content});
 for(const path of base.keys())if(base.get(path)!==null&&!current.has(path))edits.push({path,deleted:true,content:''});
 return edits;
}
export async function merge(w,initial,edits,validate,original){
 const changes=new Map(initial.map(c=>[c.path,c]));
 for(const c of edits){
  validate(c.path);
  if(ignore(c.path)||typeof c.content!=='string'||Buffer.byteLength(c.content)>200000||c.content.includes('\0'))throw Error('Unsupported terminal file');
  const file=w.files.find(f=>f.path===c.path);
  const before=changes.get(c.path)?.original??(file?await original(file):'');
  if(c.deleted?!file:file&&before===c.content)changes.delete(c.path);
  else changes.set(c.path,{path:c.path,mode:file?.mode||'100644',original:before,content:c.deleted?'':c.content,deleted:!!c.deleted});
 }
 return [...changes.values()];
}
