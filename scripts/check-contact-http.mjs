import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import net from 'node:net';

const probe = net.createServer();
await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve));
const port = probe.address().port;
await new Promise(resolve => probe.close(resolve));
const server = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'public'], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
let bootError = null;
server.on('error', error => { bootError = error; });
server.stdout.resume();server.stderr.resume();
const url = `http://127.0.0.1:${port}/api/contact.php`;
try {
  let ready = false;
  for (let attempt=0;attempt<40;attempt++) {
    if (bootError) throw bootError;
    try { const response=await fetch(url); if(response.status===405){ready=true;break;} } catch {}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(ready,'PHP test server did not become ready.');
  const json = { 'Content-Type':'application/json' };
  const cases = [
    [{method:'GET'},405],
    [{method:'POST',headers:{'Content-Type':'text/plain'},body:'test'},415],
    [{method:'POST',headers:json,body:'invalid json'},400],
    [{method:'POST',headers:json,body:'{}'},422],
    [{method:'POST',headers:{...json,Origin:'https://another-domain.example'},body:'{}'},403],
    [{method:'POST',headers:{...json,'Sec-Fetch-Site':'cross-site'},body:'{}'},403],
    [{method:'POST',headers:json,body:'x'.repeat(20000)},413],
  ];
  for(const [options,status] of cases){const response=await fetch(url,options);assert.equal(response.status,status);assert.equal((await response.json()).ok,false);assert.equal(response.headers.get('cache-control'),'no-store');}
  console.log('PASS: live PHP HTTP routing, method handling, same-origin checks, JSON validation, required fields, payload size, and no-cache responses. No emails were sent.');
} finally { server.kill(); }
