
window.onerror = function(message, source, lineno, colno, error) {
    window.electronAPI && window.electronAPI.chatAi && window.electronAPI.chatAi('ERROR: ' + message + ' at ' + lineno);
    require('fs').appendFileSync('d:/CS/GmailApp/error.log', message + '\n');
};
