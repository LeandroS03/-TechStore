const express = require('express');
const path = require('node:path');

const app = express();
const puerto = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

if (require.main === module) {
    app.listen(puerto, '127.0.0.1', () => {
        console.log('TechStore disponible en http://127.0.0.1:' + puerto);
    });
}

module.exports = app;
