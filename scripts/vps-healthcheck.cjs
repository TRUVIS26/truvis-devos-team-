#!/usr/bin/env node
// Read-only, bounded VPS release-readiness probe. Run from the host or a
// temporary node:22-bookworm container with host networking, read-only
// metadata/artifact mounts, dropped capabilities and no Docker socket.
// Never emits bearer-like publication tokens, environment data or response bodies.
'use strict';
const fs=require('node:fs'), net=require('node:net'), http=require('node:http'), https=require('node:https'), crypto=require('node:crypto'), path=require('node:path');
const metadata=process.env.TRUVIS_DOCKER_METADATA||'/var/lib/docker/containers';
const artifacts=process.env.TRUVIS_EMIRALX_ARTIFACTS||'/var/lib/docker/volumes/emx-pipeline-artifacts/_data';
const result={checkedAt:new Date().toISOString(),policy:[],tcp:[],http:[],artifacts:[],failures:[]};
const fail=s=>result.failures.push(s);
function policy(){
 for(const id of fs.readdirSync(metadata)){
  const dir=path.join(metadata,id);
  if(!fs.existsSync(path.join(dir,'config.v2.json')))continue;
  const c=JSON.parse(fs.readFileSync(path.join(dir,'config.v2.json'),'utf8'));
  if(!c.Name||c.Name.includes('truvis-maintenance'))continue;
  const h=JSON.parse(fs.readFileSync(path.join(dir,'hostconfig.json'),'utf8'));
  const row={name:c.Name,id:id.slice(0,12),running:Boolean(c.State?.Running),privileged:Boolean(h.Privileged),networkMode:h.NetworkMode,memoryMiB:Math.round((h.Memory||0)/1048576),cpu:h.NanoCpus?h.NanoCpus/1e9:h.CpuQuota>0?h.CpuQuota/(h.CpuPeriod||100000):0,pids:h.PidsLimit||0,logDriver:h.LogConfig?.Type,logMaxSize:h.LogConfig?.Config?.['max-size']||null,logMaxFile:h.LogConfig?.Config?.['max-file']||null,readonlyRoot:Boolean(h.ReadonlyRootfs),noNewPrivileges:(h.SecurityOpt||[]).some(s=>s.includes('no-new-privileges')),dockerSocket:Object.values(c.MountPoints||{}).some(m=>String(m.Source).endsWith('/docker.sock'))};
  result.policy.push(row);
  if(row.privileged)fail(row.name+': privileged container');
  if(row.logDriver==='json-file'&&(!row.logMaxSize||!row.logMaxFile))fail(row.name+': unbounded json-file logs');
  if(row.dockerSocket&&row.name!=='/traefik-traefik-1')fail(row.name+': unexpected Docker socket');
 }
 if(!result.policy.length)fail('No workload metadata found');
}
function tcp(name,port){return new Promise(resolve=>{
 const s=net.createConnection({host:'127.0.0.1',port});let done=false;
 const finish=ok=>{if(done)return;done=true;s.destroy();result.tcp.push({name,port,ok});if(!ok)fail(name+': TCP failed');resolve()};
 s.setTimeout(3000);s.on('connect',()=>finish(true));s.on('timeout',()=>finish(false));s.on('error',()=>finish(false));
})}
function request(client,options){return new Promise(resolve=>{
 const r=client.request({...options,timeout:5000},res=>{res.resume();resolve({status:res.statusCode,length:res.headers['content-length']||null})});
 r.on('timeout',()=>r.destroy());r.on('error',()=>resolve({status:0,length:null}));r.end();
})}
async function checkHttp(name,port,p){
 const r=await request(http,{host:'127.0.0.1',port,path:p,method:'GET'});
 result.http.push({name,status:r.status});if(r.status!==200)fail(name+': HTTP health failed');
}
async function delivery(){
 const entries=Object.entries(JSON.parse(fs.readFileSync(path.join(artifacts,'published.json'),'utf8')))).filter(([k,v])=>/^[A-Za-z0-9_-]+$/.test(k)&&Number.isSafeInteger(v)&&v>0);
 if(!entries.length){fail('No published build');return}
 const build=Math.max(...entries.map(([,v])=>v));const matches=entries.filter(([,v])=>v===build);
 if(matches.length!==1){fail('Ambiguous published build');return}
 const [token]=matches[0],dir=path.join(artifacts,'builds',String(build));
 const files=fs.readdirSync(dir).filter(n=>/^emiralx(?:-business)?-.*\.apk$/.test(n));
 if(files.length!==2||files.filter(n=>n.startsWith('emiralx-business-')).length!==1){fail('Expected one Individual APK and one Business APK');return}
 for(const file of files){
  const f=path.join(dir,file),bytes=fs.statSync(f).size,hash=crypto.createHash('sha256');
  for await(const chunk of fs.createReadStream(f))hash.update(chunk);
  const expected=fs.readFileSync(f+'.sha256','utf8').trim().split(/\s+/)[0];
  const hashOk=hash.digest('hex')===expected;
  const r=await request(https,{host:'qa.emiral.app',port:443,path:'/builds/'+encodeURIComponent(token)+'/'+encodeURIComponent(file),method:'HEAD'});
  const httpsOk=r.status===200&&Number(r.length)===bytes;
  result.artifacts.push({build,file,bytes,hashOk,httpsStatus:r.status,httpsOk});
  if(!hashOk||!httpsOk)fail(file+': delivery validation failed');
 }
}
(async()=>{
 try{policy()}catch(e){fail('Docker metadata audit failed: '+(e.code||e.name))}
 for(const [name,port] of [['embex-api',8095],['g9x-db',5434],['amna-falkordb',6379],['amna-browser',3006],['amna-graphiti',8765],['n8n',32769],['unclassified-db',32768],['ingress-http',80],['ingress-https',443]])await tcp(name,port);
 await checkHttp('embex-api-db',8095,'/engine/v1/health');await checkHttp('n8n',32769,'/healthz');
 try{await delivery()}catch(e){fail('Artifact audit failed: '+(e.code||e.name))}
 console.log(JSON.stringify(result,null,2));process.exitCode=result.failures.length?1:0;
})().catch(e=>{console.error('Probe failed: '+(e.code||e.name));process.exitCode=1});
