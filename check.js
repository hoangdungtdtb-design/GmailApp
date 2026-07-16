const fs = require('fs');
let esprima;
try {
    esprima = require('esprima');
} catch (e) {
    console.log("Please run npm install esprima");
    process.exit(1);
}
try {
    esprima.parseScript(fs.readFileSync('preload.js', 'utf8'));
    console.log('No syntax error');
} catch (e) {
    console.log(e.toString());
}
