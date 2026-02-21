const fs = require('fs')
const path = require('path')

function copyDir(src, dest){
  if(!fs.existsSync(src)) return
  fs.mkdirSync(dest, { recursive: true })
  for(const entry of fs.readdirSync(src, { withFileTypes: true })){
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if(entry.isDirectory()) copyDir(srcPath, destPath)
    else fs.copyFileSync(srcPath, destPath)
  }
}

const cwd = process.cwd()
const roots = ['images','css','js']
for(const r of roots){
  const src = path.join(cwd, r)
  const dest = path.join(cwd, 'public', r)
  console.log(`Syncing ${r} → public/${r}`)
  copyDir(src, dest)
}

console.log('Assets synced into public/.')
