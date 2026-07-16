const { app } = require('electron');
const fs = require('fs');
app.setPath('userData', app.getPath('appData') + '\\gmailapp');
fs.writeFileSync('userdata_path.txt', app.getPath('userData'));
app.quit();
