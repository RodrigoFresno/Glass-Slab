const {app,BrowserWindow}=require('electron');
const path=require('node:path');
function createWindow(){
 const win=new BrowserWindow({width:1440,height:960,minWidth:920,minHeight:700,title:'Glass Slab Studio',backgroundColor:'#09090d',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
 if(app.isPackaged) win.loadFile(path.join(__dirname,'..','dist','index.html'));
 else win.loadURL('http://127.0.0.1:5173');
}
app.whenReady().then(()=>{createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
