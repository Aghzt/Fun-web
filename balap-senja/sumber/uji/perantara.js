// perantara.js : PeerServer lokal untuk menguji main bareng di satu komputer. Butuh `npm i peer`.
const { PeerServer } = require('peer'); PeerServer({ port: 9100, host: '127.0.0.1', path: '/' }, () => console.log('PeerServer siap'));
