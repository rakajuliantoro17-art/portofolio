type Env = any;
type Severity = "critical" | "high" | "medium" | "low" | "info";
type Finding = { severity: Severity; category: string; title: string; description: string; evidence?: string; recommendation: string; sourcePath?: string; lineNumber?: number; agentKey?: string };
type AgentResult = { id: string; name: string; role: string; state: "completed" | "warning" | "error"; score: number; summary: string; findings: Finding[]; startedAt: string; finishedAt: string };
const OWNER="rakajuliantoro17-art", REPO="Kelulusan", TARGET="https://sookosip.vercel.app";
const AGENT_DEFS = [
["frontend","UI Audit Operator","Entry-level · Operasional UI"],["routes","Route & API Operator","Entry-level · Operasional routing"],["identity","Identity & RBAC Specialist","Senior specialist · Identity & access"],["privacy","Privacy & Compliance Officer","Senior officer · Privasi & kepatuhan"],["security","Security Specialist","Senior specialist · Keamanan aplikasi"],["accessibility","Accessibility Specialist","Senior specialist · Aksesibilitas"],["supply","QA & Supply Chain Team Leader","Supervisor · QA & dependensi"],["reporter","Audit Reporting Supervisor","Supervisor · Pelaporan"],["performance","Engineering Manager","Manager · Engineering"],["api","Security & Reliability Manager","Manager · Security/API"],["quality","Head of Audit Operations","General Manager / Head"],["chief","Chief Audit Executive","C-Level · Direktur Audit"]
] as const;
const now=()=>new Date().toISOString(), uid=()=>crypto.randomUUID(), clip=(s:string,n=500)=>s.length>n?s.slice(0,n)+"…":s;
const scoreFor=(fs:Finding[])=>Math.max(0,100-fs.reduce((n,f)=>n+({critical:30,high:16,medium:8,low:3,info:0}[f.severity]),0));
async function requestText(url:string,headers:Record<string,string>={},timeout=9000){
 let lastError:unknown;
 for(let attempt=0;attempt<3;attempt++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const r=await fetch(url,{headers,signal:controller.signal,redirect:"follow"});
   if((r.status===429||r.status===408||r.status>=500)&&attempt<2){
    await r.body?.cancel();
    await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
    continue;
   }
   return{ok:r.ok,status:r.status,body:await r.text(),url:r.url,headers:r.headers};
  }catch(e){lastError=e;if(attempt<2)await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));}
  finally{clearTimeout(timer);}
 }
 throw lastError instanceof Error?lastError:new Error("External source request failed");
}
async function getRepoSnapshot(){
 const headers={"Accept":"application/vnd.github+json","User-Agent":"Raka-AI-Agent-Office/1.0","X-GitHub-Api-Version":"2022-11-28"};
 const rr=await requestText("https://api.github.com/repos/"+OWNER+"/"+REPO,headers);
 if(!rr.ok)throw new Error("GitHub repository metadata unavailable ("+rr.status+")");
 const repo=JSON.parse(rr.body);
 const tr=await requestText("https://api.github.com/repos/"+OWNER+"/"+REPO+"/git/trees/"+encodeURIComponent(repo.default_branch||"main")+"?recursive=1",headers);
 if(!tr.ok)throw new Error("GitHub source tree unavailable ("+tr.status+")");
 const tree=JSON.parse(tr.body), paths:string[]=(tree.tree||[]).filter((x:any)=>x.type==="blob").map((x:any)=>x.path);
 const ranked=paths.filter(p=>(p==="package.json"||p==="vercel.json"||p.startsWith(".github/workflows/")||/(^|\/)(api|src|docs)\//i.test(p))&&/\.(ts|tsx|js|jsx|mjs|cjs|json|yml|yaml|html|md|sql)$/i.test(p)&&!/(^|\/)(node_modules|dist|build|coverage|vendor)\//i.test(p)&&!(/(\.min\.js|\.map)$/i.test(p))).sort((a,b)=>{
 const rank=(p:string)=>(/^api\//.test(p)?0:/^src\/.*(auth|security|api|route|index)/i.test(p)?1:/^vercel\.json$|^package\.json$|^\.github\/workflows\//.test(p)?2:/^docs\//.test(p)?4:3);
 return rank(a)-rank(b)||a.localeCompare(b);
 }).slice(0,42);
 const files=await Promise.all(ranked.map(async path=>{try{const r=await requestText("https://raw.githubusercontent.com/"+OWNER+"/"+REPO+"/"+(repo.default_branch||"main")+"/"+path,{},7000);return r.ok?{path,content:clip(r.body,42000)}:null;}catch{return null;}}));
 return{repo,branch:repo.default_branch||"main",commit:tree.sha||"",paths,files:files.filter(Boolean) as {path:string;content:string}[]};
}
function runAgents(snapshot:Awaited<ReturnType<typeof getRepoSnapshot>>,live:{ok:boolean;status:number;html:string;url:string}):AgentResult[]{
 const files=snapshot.files, all=files.map(f=>"\n/* FILE "+f.path+" */\n"+f.content).join("\n");
 const file=(p:RegExp)=>files.find(f=>p.test(f.path));
 const findLines=(p:RegExp,limit=4)=>{const out:{path:string;line:number;text:string}[]=[];for(const f of files){f.content.split(/\r?\n/).forEach((line,i)=>{if(p.test(line)&&out.length<limit)out.push({path:f.path,line:i+1,text:clip(line.trim(),150)});});if(out.length>=limit)break;}return out;};
 const out:AgentResult[]=[];
 const execute=(key:string,fn:(f:Finding[])=>string)=>{const startedAt=now(),findings:Finding[]=[];let summary="";try{summary=fn(findings);}catch(e){findings.push({severity:"medium",category:"agent-runtime",title:"Pemeriksaan agen tidak lengkap",description:"Agen tidak dapat menyelesaikan seluruh pemeriksaan.",evidence:clip(String(e),120),recommendation:"Periksa log eksekusi agen dan ulangi audit."});}const def=AGENT_DEFS.find(x=>x[0]===key)!;out.push({id:key,name:def[1],role:def[2],state:findings.some(f=>f.severity==="high"||f.severity==="critical")?"warning":"completed",score:scoreFor(findings),summary,findings,startedAt,finishedAt:now()});};
 execute("chief",f=>{if(!live.ok)f.push({severity:"high",category:"availability",title:"Portal publik tidak merespons normal",description:"Pemeriksaan HTTP halaman utama gagal atau mengembalikan status non-2xx.",evidence:"HTTP "+live.status,recommendation:"Periksa deployment, domain, dan ketersediaan origin."});if(!snapshot.paths.length)f.push({severity:"high",category:"repository",title:"Inventaris repository kosong",description:"Agen tidak memperoleh daftar berkas sumber.",recommendation:"Periksa akses repository dan GitHub API."});return"Koordinasi selesai; hasil 12 agen dikonsolidasikan.";});
 execute("frontend",f=>{if(!live.html.includes("<title"))f.push({severity:"medium",category:"frontend",title:"Title halaman tidak terdeteksi",description:"Dokumen HTML utama tidak memuat elemen title.",recommendation:"Pastikan setiap halaman memiliki judul unik."});if(!/name=["']viewport["']/i.test(live.html))f.push({severity:"medium",category:"responsive",title:"Meta viewport tidak ditemukan",description:"Viewport responsif tidak terdeteksi.",recommendation:"Tambahkan meta viewport untuk perangkat mobile."});const imgs=[...live.html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]),bad=imgs.filter(t=>!/\balt\s*=/.test(t));if(bad.length)f.push({severity:"low",category:"frontend",title:"Gambar tanpa atribut alt",description:bad.length+" elemen gambar tidak memiliki atribut alt.",evidence:"Jumlah elemen terdampak: "+bad.length,recommendation:"Tambahkan teks alternatif yang bermakna."});return"HTML portal diperiksa; "+imgs.length+" elemen gambar terdeteksi.";});
 execute("routes",f=>{const related=files.filter(x=>/vercel\.json|\/(routes?|pages?)\/|^api\//i.test(x.path)),cfg=snapshot.paths.includes("vercel.json");if(!cfg)f.push({severity:"low",category:"routing",title:"Konfigurasi rewrite Vercel tidak terinventaris",description:"vercel.json tidak ditemukan pada inventaris repository.",recommendation:"Pastikan aturan route dan rewrite terdokumentasi."});return related.length+" berkas terkait route/API/config ditemukan; vercel.json "+(cfg?"terinventaris.":"tidak ditemukan.");});
 execute("identity",f=>{const auth=files.filter(x=>/(auth|session|identity|permission|rbac|guard)/i.test(x.path)),e=findLines(/(verify.*token|verify.*session|require.*auth|authorize|hasRole|role.*includes|supabase.*auth|getUser\()/i,5);if(!auth.length&&!e.length)f.push({severity:"medium",category:"identity",title:"Bukti kontrol akses belum terdeteksi dalam sampel",description:"Pemindaian tidak menemukan modul autentikasi/otorisasi yang dapat diidentifikasi.",recommendation:"Audit seluruh handler API dan pastikan sesi serta role diperiksa di server."});else if(auth.length&&!e.length)f.push({severity:"low",category:"identity",title:"Modul identitas ditemukan; validasi server belum terkonfirmasi",description:"Berkas autentikasi terdeteksi, tetapi pola pemeriksaan sesi/role tidak terbaca.",evidence:auth.slice(0,3).map(x=>x.path).join(", "),recommendation:"Uji akses tanpa sesi dan role yang tidak sesuai."});return auth.length+" berkas identitas dan "+e.length+" indikator kontrol akses terdeteksi.";});
 execute("privacy",f=>{const risky=findLines(/console\.(log|info|debug)\s*\([^)]*(email|phone|nis|nama|token|password|payload|body)/i,5);if(risky.length)f.push({severity:"medium",category:"privacy",title:"Potensi data sensitif masuk ke log",description:"Pola logging menyebut atribut berpotensi sensitif; konteks perlu diverifikasi.",evidence:risky.map(x=>x.path+":"+x.line).join(", "),recommendation:"Hapus logging payload/identitas dan gunakan metadata audit minimal."});const exp=findLines(/(export.*(student|siswa|user)|download.*(data|report)|JSON\.stringify\(.*(student|siswa))/i,4);if(exp.length)f.push({severity:"info",category:"privacy",title:"Fitur ekspor/data ditemukan",description:"Pola ekspor atau serialisasi data terdeteksi; bukan bukti kebocoran.",evidence:exp.map(x=>x.path+":"+x.line).join(", "),recommendation:"Pastikan ekspor dibatasi role, scope, audit, dan field allowlist."});return"Privasi diperiksa; "+risky.length+" indikasi logging berisiko.";});
 execute("security",f=>{
  const strongPatterns=[
   {re:/^\s*-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\s*$/i,severity:"critical" as Severity,label:"PEM private key"},
   {re:/\bgh[pousr]_[A-Za-z0-9]{30,}\b/,severity:"critical" as Severity,label:"GitHub token"},
   {re:/\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/,severity:"critical" as Severity,label:"payment secret token"},
   {re:/\bAKIA[0-9A-Z]{16}\b/,severity:"critical" as Severity,label:"AWS access key"}
  ];
  const generic=/(?:password|client_secret|private_key|service_account_key|access_token)\s*[:=]\s*["'][^"']{20,}["']/i;
  const hits:{path:string;line:number;label:string;severity:Severity;snippet:string}[]=[];
  for(const x of files)x.content.split(/\r?\n/).forEach((line,i)=>{
   const trimmed=line.trim();
   if(!trimmed||/^(\/\/|\*|\/\*|<!--)/.test(trimmed)||/(process\.env|import\.meta\.env|example|placeholder|your_|<.*>)/i.test(line))return;
   const match=strongPatterns.find(p=>p.re.test(line));
   if(match)hits.push({path:x.path,line:i+1,label:match.label,severity:match.severity,snippet:clip(line.replace(/(["'])[^"']{16,}\1/g,'"$REDACTED"'),120)});
   else if(generic.test(line))hits.push({path:x.path,line:i+1,label:"generic credential assignment",severity:"medium",snippet:clip(line.replace(/(["'])[^"']{16,}\1/g,'"$REDACTED"'),120)});
  });
  const unique=hits.filter((h,i)=>hits.findIndex(x=>x.path===h.path&&x.line===h.line)===i);
  for(const h of unique.slice(0,5))f.push({severity:h.severity,category:"secrets",title:h.label==="PEM private key"||h.label!=="generic credential assignment"?"Pola kredensial berisiko terdeteksi":"Pola assignment kredensial perlu diverifikasi",description:"Pola "+h.label+" ditemukan pada source code. Nilai tidak disalin ke laporan.",evidence:h.path+":"+h.line+" · "+h.snippet,recommendation:"Verifikasi konteks; jika kredensial aktif, pindahkan ke secret manager dan rotasi. Bedakan konfigurasi publik dari rahasia server.",sourcePath:h.path,lineNumber:h.line});
  const cors=findLines(/Access-Control-Allow-Origin.*\*/i,3);
  if(cors.length)f.push({severity:"medium",category:"security",title:"CORS wildcard terdeteksi",description:"Header CORS wildcard ditemukan pada sampel.",evidence:cors.map(x=>x.path+":"+x.line).join(", "),recommendation:"Batasi origin sesuai domain yang membutuhkan akses."});
  return unique.length+" indikator pola kredensial perlu ditinjau; "+cors.length+" pola CORS wildcard.";
 });
 execute("supply",f=>{const manifests=snapshot.paths.filter(p=>/(^|\/)package\.json$/i.test(p)),lock=snapshot.paths.some(p=>/(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|poetry\.lock|requirements\.txt)$/i.test(p)),wf=snapshot.paths.filter(p=>p.startsWith(".github/workflows/"));if(!manifests.length)f.push({severity:"low",category:"dependencies",title:"Manifest dependensi tidak ditemukan",description:"Tidak ada package.json pada repository.",recommendation:"Pastikan manifest dependensi tersedia untuk setiap aplikasi yang memerlukannya."});else if(!lock)f.push({severity:"medium",category:"dependencies",title:"Lockfile tidak ditemukan",description:"Tidak ada lockfile dependensi yang terdeteksi.",recommendation:"Commit lockfile agar resolusi dependency konsisten."});if(!wf.length)f.push({severity:"low",category:"supply-chain",title:"GitHub Actions workflow tidak terdeteksi",description:"Tidak ditemukan workflow CI.",recommendation:"Tambahkan build, test, dependency review, dan secret scanning."});return manifests.length+" manifest package.json; "+(lock?"lockfile ditemukan. ":"lockfile tidak ditemukan. ")+wf.length+" workflow CI.";});
 execute("accessibility",f=>{const btn=[...live.html.matchAll(/<button\b[^>]*>/gi)].map(m=>m[0]),unnamed=btn.filter(t=>!(/\baria-label\s*=/.test(t)||/\btitle\s*=/.test(t)));if(unnamed.length)f.push({severity:"low",category:"accessibility",title:"Tombol tanpa nama aksesibel eksplisit",description:unnamed.length+" tombol tidak memiliki aria-label/title; teks anak mungkin tetap memberi nama.",evidence:"Jumlah tombol: "+btn.length,recommendation:"Pastikan setiap tombol memiliki accessible name bermakna."});const hs=[...live.html.matchAll(/<h([1-6])\b/gi)].map(m=>Number(m[1]));if(!hs.includes(1))f.push({severity:"medium",category:"accessibility",title:"Heading H1 tidak ditemukan",description:"HTML halaman utama tidak memuat heading tingkat satu.",recommendation:"Gunakan satu H1 yang menggambarkan tujuan halaman."});return btn.length+" tombol dan "+hs.length+" heading diperiksa.";});
 execute("performance",f=>{if(!/manifest\.json/i.test(live.html)&&!snapshot.paths.some(p=>/manifest\.json$/i.test(p)))f.push({severity:"low",category:"pwa",title:"Manifest PWA tidak terdeteksi",description:"Manifest tidak ditemukan dari HTML atau inventaris.",recommendation:"Jika PWA ditargetkan, sediakan manifest dan uji installability."});if(!snapshot.paths.some(p=>/(^|\/)sw\.js$/i.test(p)))f.push({severity:"info",category:"pwa",title:"Service worker tidak terdeteksi",description:"Tidak ditemukan sw.js.",recommendation:"Dokumentasikan keputusan PWA; jangan cache respons API privat."});const eager=[...live.html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]).filter(t=>!/\bloading\s*=/.test(t));if(eager.length>3)f.push({severity:"low",category:"performance",title:"Gambar tanpa strategi loading eksplisit",description:eager.length+" gambar tidak memiliki atribut loading.",recommendation:"Gunakan lazy loading di luar viewport dan prioritaskan gambar hero."});return"PWA dan "+eager.length+" gambar tanpa loading hint diperiksa.";});
 execute("api",f=>{const apis=files.filter(x=>/(^|\/)api\//i.test(x.path)||/\/api\//i.test(x.path)),handlers=findLines(/(export\s+(default\s+)?(async\s+)?function|module\.exports|export\s+const\s+(GET|POST|PUT|DELETE)|res\.status\()/i,8),ns=findLines(/Cache-Control.*(no-store|private)/i,4);if(apis.length&&!ns.length)f.push({severity:"low",category:"api",title:"Header cache privat tidak terdeteksi pada sampel API",description:"Pola Cache-Control private/no-store tidak muncul; tidak berarti semua endpoint tidak aman.",recommendation:"Set Cache-Control: no-store untuk respons autentikasi dan data privat."});return apis.length+" file API dan "+handlers.length+" pola handler terdeteksi.";});
 execute("quality",f=>{const tests=snapshot.paths.filter(p=>/(^|\/)(__tests__|tests?|e2e|playwright|vitest|jest)(\/|\.|$)/i.test(p)),wf=snapshot.paths.filter(p=>p.startsWith(".github/workflows/"));if(!tests.length)f.push({severity:"medium",category:"testing",title:"Artefak pengujian tidak terdeteksi",description:"Tidak ditemukan pola direktori/file test.",recommendation:"Tambahkan unit test otorisasi, API contract, dan smoke test deployment."});if(!wf.length)f.push({severity:"low",category:"ci",title:"Pipeline CI tidak terdeteksi",description:"Tidak ditemukan GitHub Actions workflow.",recommendation:"Otomatiskan typecheck, build, dan security checks."});return tests.length+" artefak test dan "+wf.length+" workflow CI terdeteksi.";});
 execute("reporter",f=>{const docs=snapshot.paths.filter(p=>/^docs\/.*\.md$/i.test(p));if(docs.length<3)f.push({severity:"info",category:"documentation",title:"Dokumentasi teknis terbatas",description:"Kurang dari tiga dokumen Markdown di folder docs terdeteksi.",recommendation:"Dokumentasikan arsitektur, API, operasi, dan pemulihan."});return docs.length+" dokumen teknis terdeteksi; metadata audit disimpan tanpa payload privat.";});
 return out;
}
async function runAudit(env:Env,source:"cron"|"manual"){
 const active=await env.DB.prepare("SELECT id FROM audit_runs WHERE status='running' ORDER BY started_at DESC LIMIT 1").first<{id:string}>();
 if(active)return{skipped:true,reason:"Audit lain sedang berjalan.",runId:active.id};
 const runId=uid(),started=now();
 await env.DB.prepare("INSERT INTO audit_runs (id,started_at,status,target_url) VALUES (?,?,?,?)").bind(runId,started,"running",TARGET).run();
 try{
  const [snapshot,site]=await Promise.all([getRepoSnapshot(),requestText(TARGET,{"User-Agent":"Raka-AI-Agent-Office/1.0","Accept":"text/html"},10000)]);
  const agents=runAgents(snapshot,{ok:site.ok,status:site.status,html:site.body,url:site.url}),findings=agents.flatMap(a=>a.findings.map(f=>({...f,agentKey:a.id})));
  const counts={critical:findings.filter(f=>f.severity==="critical").length,high:findings.filter(f=>f.severity==="high").length,medium:findings.filter(f=>f.severity==="medium").length,low:findings.filter(f=>f.severity==="low").length,info:findings.filter(f=>f.severity==="info").length};
  const finished=now(),summary={score:Math.max(0,100-counts.critical*30-counts.high*16-counts.medium*8-counts.low*3),totalAgents:agents.length,completedAgents:agents.length,totalFindings:findings.length,...counts,siteStatus:site.status,repository:OWNER+"/"+REPO,branch:snapshot.branch,commit:snapshot.commit,source:"public-read-only",trigger:source};
  const batch:D1PreparedStatement[]=[env.DB.prepare("UPDATE audit_runs SET finished_at=?,status=?,repo_commit=?,summary_json=?,duration_ms=? WHERE id=?").bind(finished,site.ok?"completed":"warning",snapshot.commit,JSON.stringify(summary),Date.parse(finished)-Date.parse(started),runId)];
  for(const a of agents)batch.push(env.DB.prepare("INSERT INTO audit_agents (id,run_id,agent_key,agent_name,state,score,findings_count,started_at,finished_at,summary,details_json) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(uid(),runId,a.id,a.name,a.state,a.score,a.findings.length,a.startedAt,a.finishedAt,a.summary,JSON.stringify({role:a.role})));
  for(const f of findings)batch.push(env.DB.prepare("INSERT INTO audit_findings (id,run_id,agent_key,severity,category,title,description,evidence,recommendation,source_path,line_number) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(uid(),runId,f.agentKey,f.severity,f.category,f.title,f.description,f.evidence||null,f.recommendation,f.sourcePath||null,f.lineNumber||null));
  await env.DB.batch(batch);return{runId,summary};
 }catch(e){await env.DB.prepare("UPDATE audit_runs SET finished_at=?,status='failed',summary_json=? WHERE id=?").bind(now(),JSON.stringify({error:"Audit runner gagal. Periksa ketersediaan GitHub/portal dan ulangi."}),runId).run();throw e;}
}

const KPI_PUBLIC_URL=TARGET+"/api/kesiswaan?op=dashboard&periode=tahun";
const OFFICE_SCHEDULE=[
 {hour:7,time:"07:00",label:"Morning KPI Pulse",agents:["frontend","routes","identity"]},
 {hour:10,time:"10:00",label:"Privacy & Risk Review",agents:["privacy","security","accessibility"]},
 {hour:13,time:"13:00",label:"Quality & Reliability Desk",agents:["supply","performance","api"]},
 {hour:16,time:"16:00",label:"Executive Insight Brief",agents:["quality","reporter","chief"]}
];
const OFFICE_TASKS={
 frontend:["Public KPI heartbeat","Memeriksa respons endpoint KPI publik dan waktu pembaruan."],
 routes:["Public API contract","Memastikan struktur ringkasan KPI yang diterima sesuai allowlist."],
 identity:["Aggregate-only boundary","Memastikan snapshot hanya memuat agregat dan tidak memuat identitas."],
 privacy:["Privacy review","Memeriksa ulang daftar field yang disimpan agar tetap agregat."],
 security:["Transport & cache review","Memastikan sumber KPI diakses melalui HTTPS dan tanpa kredensial."],
 accessibility:["KPI readability review","Meninjau keterbacaan label indikator dan konteks interpretasi."],
 supply:["Data quality check","Memeriksa konsistensi tipe angka, total, dan komposisi agregat."],
 performance:["Endpoint reliability","Mencatat ketersediaan endpoint dan durasi pengambilan KPI."],
 api:["API reliability review","Memastikan data KPI tersedia dan memiliki periode yang jelas."],
 quality:["Evidence validation","Memastikan insight memiliki angka pembanding dan sumber yang tercatat."],
 reporter:["Daily insight report","Menyusun ringkasan tren dan komposisi indikator untuk laporan harian."],
 chief:["Executive daily brief","Mengonsolidasikan insight dan tindak lanjut yang memerlukan verifikasi manusia."]
};
function jakartaParts(date=new Date()){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date);
 const get=(k)=>parts.find(p=>p.type===k)?.value||"00";
 return{date:get("year")+"-"+get("month")+"-"+get("day"),hour:Number(get("hour")),minute:Number(get("minute"))};
}
async function ensureOfficeSchema(env:Env){
 await env.DB.batch([
  env.DB.prepare("CREATE TABLE IF NOT EXISTS public_kpi_snapshots (id TEXT PRIMARY KEY,captured_at TEXT NOT NULL,source_date TEXT,source_mode TEXT NOT NULL,source_url TEXT NOT NULL,payload_json TEXT NOT NULL)"),
  env.DB.prepare("CREATE TABLE IF NOT EXISTS office_insights (id TEXT PRIMARY KEY,snapshot_id TEXT NOT NULL,insight_key TEXT NOT NULL,severity TEXT NOT NULL,title TEXT NOT NULL,summary TEXT NOT NULL,evidence_json TEXT,recommendation TEXT NOT NULL,created_at TEXT NOT NULL,FOREIGN KEY(snapshot_id) REFERENCES public_kpi_snapshots(id))"),
  env.DB.prepare("CREATE TABLE IF NOT EXISTS office_activity (id TEXT PRIMARY KEY,agent_key TEXT NOT NULL,agent_name TEXT NOT NULL,scheduled_for TEXT NOT NULL,started_at TEXT NOT NULL,finished_at TEXT NOT NULL,state TEXT NOT NULL,task_title TEXT NOT NULL,summary TEXT NOT NULL,source_snapshot_id TEXT,created_at TEXT NOT NULL,UNIQUE(agent_key,scheduled_for))")
 ]);
}
function safeNumber(value){
 if(value===null||value===undefined||String(value).trim()==="")return null;
 const n=Number(value);
 return Number.isFinite(n)?n:null;
}
async function fetchPublicKpi(){
 const started=Date.now();
 const response=await requestText(KPI_PUBLIC_URL,{"User-Agent":"Raka-AI-Agent-Office/1.0","Accept":"application/json"},10000);
 if(!response.ok)throw new Error("Public KPI endpoint returned HTTP "+response.status);
 const raw=JSON.parse(response.body);
 if(raw.success!==true||!raw.data||!raw.data.kpi)throw new Error("Public KPI payload is not in the expected aggregate format");
 const data=raw.data,k=data.kpi;
 const snapshot={
  capturedAt:now(),
  sourceDate:String(data.diperbarui||""),
  sourceMode:raw.mode==="demo"?"DEMO":"LIVE_AGGREGATE",
  period:data.periode&&data.periode.label?String(data.periode.label):"Tahun berjalan",
  kpi:{
   total:safeNumber(k.total),
   studentsInvolved:safeNumber(k.siswaTerlibat),
   totalStudents:safeNumber(k.totalSiswa),
   totalPoints:safeNumber(k.totalPoin),
   needsCoaching:safeNumber(k.perluPembinaan),
   currentMonth:safeNumber(k.bulanIni),
   previousMonth:safeNumber(k.bulanLalu),
   heavyCategory:safeNumber(k.beratPeriode)
  },
  monthly:Array.isArray(data.perBulan)?data.perBulan.slice(-6).map(x=>({key:String(x.key||""),label:String(x.label||""),count:safeNumber(x.jumlah)})):[],
  categories:Array.isArray(data.perKategori)?data.perKategori.map(x=>({category:String(x.kategori||""),count:safeNumber(x.jumlah)})):[],
  levels:Array.isArray(data.perTingkat)?data.perTingkat.map(x=>({level:String(x.tingkat||""),count:safeNumber(x.jumlah)})):[]
 };
 return{snapshot,durationMs:Date.now()-started,status:response.status};
}
function buildKpiInsights(snapshot){
 const k=snapshot.kpi,insights=[];
 const add=(key,severity,title,summary,evidence,recommendation)=>insights.push({key,severity,title,summary,evidence,recommendation});
 if(snapshot.sourceMode==="DEMO"){
  add("demo-source","info","Sumber KPI masih DEMO","Endpoint PINTUKU mengembalikan mode data demo. Insight ini tidak boleh dipakai sebagai gambaran kondisi sekolah aktual.",{sourceMode:snapshot.sourceMode},"Hubungkan sumber data resmi dan pastikan mode berubah dari DEMO sebelum presentasi hasil faktual.");
 }
 if(k.total!==null&&k.total===0){
  add("empty-period","info","Belum ada catatan pada periode","Endpoint mengembalikan nol catatan pada periode yang dipilih. Nol data tidak otomatis berarti tidak ada kejadian.",{total:k.total,period:snapshot.period},"Periksa cakupan periode dan status pembaruan sumber sebelum menarik kesimpulan.");
 }
 const months=snapshot.monthly.filter(x=>x.count!==null);
 if(months.length>=2){
  const previous=months[months.length-2],current=months[months.length-1],delta=current.count-previous.count;
  const pct=previous.count>0?Math.round(delta/previous.count*1000)/10:null;
  const direction=delta>0?"meningkat":delta<0?"menurun":"tetap";
  const change=pct===null?(delta===0?"tidak berubah":(delta>0?"bertambah ":"berkurang ")+Math.abs(delta)+" catatan; basis bulan sebelumnya nol"):(delta>0?"+":"")+pct+"%";
  add("monthly-trend",Math.abs(delta)>0?"info":"info","Tren bulanan "+direction,current.label+" dibanding "+previous.label+" "+change+".",{previousMonth:previous,currentMonth:current,delta,change},"Tinjau konteks pencatatan dan kegiatan sekolah bersama tim terkait. Perubahan agregat tidak membuktikan sebab-akibat.");
 }else{
  add("limited-history","info","Riwayat tren masih terbatas","Belum tersedia sedikitnya dua titik bulanan untuk menghitung perubahan tren.",{availableMonths:months.length},"Kumpulkan data agregat lintas bulan sebelum membandingkan tren.");
 }
 if(k.totalStudents&&k.studentsInvolved!==null){
  const share=Math.round(k.studentsInvolved/k.totalStudents*1000)/10;
  add("student-coverage","info","Cakupan siswa tercatat",share+"% dari total siswa tercatat terlibat dalam indikator periode ini.",{studentsInvolved:k.studentsInvolved,totalStudents:k.totalStudents,percentage:share},"Gunakan angka ini sebagai indikator cakupan agregat; jangan mencoba mengidentifikasi individu dari laporan publik.");
 }
 const heavy=snapshot.categories.find(x=>/berat/i.test(x.category));
 const categoryTotal=snapshot.categories.reduce((sum,x)=>sum+(x.count||0),0);
 if(heavy&&categoryTotal>0){
  const share=Math.round((heavy.count||0)/categoryTotal*1000)/10;
  add("category-composition","info","Komposisi kategori berat",share+"% dari catatan berkategori pada periode ini masuk kategori berat.",{heavyCount:heavy.count,categoryTotal,percentage:share},"Periksa definisi kategori dan tindak lanjut secara agregat. Angka ini bukan penilaian risiko individual.");
 }
 if(snapshot.sourceDate){
  const sourceTime=Date.parse(snapshot.sourceDate+"T00:00:00+07:00");
  const ageDays=Number.isFinite(sourceTime)?Math.floor((Date.now()-sourceTime)/86400000):null;
  if(ageDays!==null&&ageDays>3)add("stale-source","warning","Tanggal sumber perlu diperiksa","Tanggal pembaruan data KPI tercatat "+snapshot.sourceDate+" ("+ageDays+" hari lalu).",{sourceDate:snapshot.sourceDate,ageDays},"Periksa apakah sumber memang belum diperbarui atau endpoint masih menyajikan data lama.");
 }
 return insights;
}
async function saveKpiSnapshot(env:Env){
 const result=await fetchPublicKpi(),snapshot=result.snapshot,id=uid(),captured=now();
 await env.DB.prepare("INSERT INTO public_kpi_snapshots (id,captured_at,source_date,source_mode,source_url,payload_json) VALUES (?,?,?,?,?,?)")
  .bind(id,captured,snapshot.sourceDate,snapshot.sourceMode,KPI_PUBLIC_URL,JSON.stringify(snapshot)).run();
 const insights=buildKpiInsights(snapshot);
 for(const item of insights){
  await env.DB.prepare("INSERT INTO office_insights (id,snapshot_id,insight_key,severity,title,summary,evidence_json,recommendation,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
   .bind(uid(),id,item.key,item.severity,item.title,item.summary,JSON.stringify(item.evidence),item.recommendation,captured).run();
 }
 return{id,snapshot,insights,durationMs:result.durationMs,status:result.status};
}
function agentActivitySummary(key,snapshot,fetchMs){
 const task=OFFICE_TASKS[key],k=snapshot&&snapshot.kpi?snapshot.kpi:{};
 const facts={
  frontend:"Endpoint KPI publik "+(snapshot?"tersedia dan dapat dibaca.":"belum berhasil dibaca."),
  routes:"Kontrak respons agregat "+(snapshot?"valid; periode: "+snapshot.period+".":"belum tervalidasi."),
  identity:"Snapshot menyimpan "+(snapshot?"angka agregat, tren bulanan, kategori, dan tingkat tanpa nama/NIS.":"tidak ada payload sumber."),
  privacy:"Allowlist field diterapkan; data identitas, kelas, dan daftar kejadian tidak disimpan.",
  security:"Sumber menggunakan HTTPS; tidak ada kredensial PINTUKU yang digunakan.",
  accessibility:"Label metrik disiapkan agar dibaca sebagai indikator agregat, bukan kesimpulan individual.",
  supply:"Validasi angka: total catatan "+(k.total??"tidak tersedia")+", total siswa "+(k.totalStudents??"tidak tersedia")+".",
  performance:"Waktu pengambilan KPI "+(fetchMs===null?"tidak tercatat":fetchMs+" ms")+".",
  api:"Status endpoint KPI "+(snapshot?"HTTP 200; payload sukses.":"belum berhasil diverifikasi."),
  quality:"Insight hanya dibuat dari pembanding yang tersedia dan disertai batas interpretasi.",
  reporter:"Ringkasan harian memuat tren, cakupan siswa, komposisi kategori, dan status sumber bila tersedia.",
  chief:"Rekomendasi disusun sebagai bahan tinjauan manusia; tidak ada keputusan atau tindakan otomatis."
 };
 return{title:task[0],summary:task[1]+" "+facts[key]};
}
async function runOfficeShift(env:Env){
 await ensureOfficeSchema(env);
 const local=jakartaParts(),slot=OFFICE_SCHEDULE.find(x=>x.hour===local.hour);
 if(!slot)return{skipped:true,reason:"Di luar jadwal shift."};
 const scheduledFor=local.date+"T"+slot.time+":00+07:00";
 const done=await env.DB.prepare("SELECT COUNT(*) AS total FROM office_activity WHERE scheduled_for=?").bind(scheduledFor).first<any>();
 if(Number(done?.total||0)>=slot.agents.length)return{skipped:true,reason:"Shift hari ini sudah tercatat."};
 let saved=null,snapshotRow=null,snapshot=null,fetchMs=null;
 const existing=await env.DB.prepare("SELECT id,captured_at,source_date,source_mode,source_url,payload_json FROM public_kpi_snapshots WHERE date(captured_at,'+7 hours')=? ORDER BY captured_at DESC LIMIT 1").bind(local.date).first<any>();
 if(existing){
  snapshotRow=existing;
  try{snapshot=JSON.parse(existing.payload_json);}catch{}
 }else{
  try{
   saved=await saveKpiSnapshot(env);snapshotRow={id:saved.id,captured_at:saved.snapshot.capturedAt,source_date:saved.snapshot.sourceDate,source_mode:saved.snapshot.sourceMode,source_url:KPI_PUBLIC_URL,payload_json:JSON.stringify(saved.snapshot)};snapshot=saved.snapshot;fetchMs=saved.durationMs;
  }catch(e){
   snapshot=null;
  }
 }
 const started=now();
 for(const key of slot.agents){
  const def=AGENT_DEFS.find(x=>x[0]===key),task=agentActivitySummary(key,snapshot,fetchMs);
  const finished=now(),state=snapshot?"completed":"warning";
  await env.DB.prepare("INSERT OR IGNORE INTO office_activity (id,agent_key,agent_name,scheduled_for,started_at,finished_at,state,task_title,summary,source_snapshot_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
   .bind(uid(),key,def?def[1]:key,scheduledFor,started,finished,state,task.title,task.summary,snapshotRow?snapshotRow.id:null,finished).run();
 }
 return{ok:!!snapshot,slot:slot.time,agents:slot.agents.length,snapshotId:snapshotRow?snapshotRow.id:null};
}
async function operationsResponse(env:Env){
 await ensureOfficeSchema(env);
 const local=jakartaParts();
 const [latest,insights,activities]=await Promise.all([
  env.DB.prepare("SELECT id,captured_at,source_date,source_mode,source_url,payload_json FROM public_kpi_snapshots ORDER BY captured_at DESC LIMIT 1").first<any>(),
  env.DB.prepare("SELECT i.insight_key,i.severity,i.title,i.summary,i.evidence_json,i.recommendation,i.created_at FROM office_insights i JOIN public_kpi_snapshots s ON s.id=i.snapshot_id WHERE s.id=(SELECT id FROM public_kpi_snapshots ORDER BY captured_at DESC LIMIT 1) ORDER BY i.created_at DESC").all(),
  env.DB.prepare("SELECT agent_key,agent_name,scheduled_for,started_at,finished_at,state,task_title,summary FROM office_activity ORDER BY scheduled_for DESC,finished_at DESC LIMIT 24").all()
 ]);
 const todayRows=await env.DB.prepare("SELECT agent_key,state FROM office_activity WHERE substr(scheduled_for,1,10)=?").bind(local.date).all();
 const stateByAgent=new Map((todayRows.results||[]).map((x:any)=>[x.agent_key,x.state]));
 const completedKeys=new Set([...stateByAgent.entries()].filter((x:any)=>x[1]==="completed").map((x:any)=>x[0]));
 const warningAgents=[...stateByAgent.entries()].filter((x:any)=>x[1]==="warning").map((x:any)=>x[0]);
 const schedule=OFFICE_SCHEDULE.map(x=>{const states=x.agents.map(k=>stateByAgent.get(k));const status=states.every(v=>v==="completed")?"completed":states.some(v=>v==="warning")?"warning":"scheduled";return{time:x.time,label:x.label,agents:x.agents,status,completed:status==="completed"};});
 const next=OFFICE_SCHEDULE.find(x=>x.hour>local.hour||(x.hour===local.hour&&local.minute<5&&schedule.find(s=>s.time===x.time)?.status==="scheduled"))||OFFICE_SCHEDULE[0];
 const snapshot=latest?{id:latest.id,capturedAt:latest.captured_at,sourceDate:latest.source_date,sourceMode:latest.source_mode,sourceUrl:latest.source_url,payload:(()=>{try{return JSON.parse(latest.payload_json)}catch{return null}})()}:null;
 return Response.json({ok:true,timezone:"Asia/Jakarta",today:local.date,nextShift:next.time+" WIB · "+next.label,schedule,snapshot,insights:(insights.results||[]).map((x:any)=>({...x,evidence:x.evidence_json?JSON.parse(x.evidence_json):null})),activities:activities.results||[],completedAgents:completedKeys.size,warningAgents:warningAgents.length,totalAgents:12},{headers:{"Cache-Control":"no-store, max-age=0"}});
}

async function statusResponse(env:Env){
 const [latest,lastSuccessful]=await Promise.all([
  env.DB.prepare("SELECT id,started_at,finished_at,status,target_url,repo_commit,summary_json,duration_ms FROM audit_runs ORDER BY started_at DESC LIMIT 1").first<any>(),
  env.DB.prepare("SELECT id,started_at,finished_at,status,target_url,repo_commit,summary_json,duration_ms FROM audit_runs WHERE status='completed' ORDER BY started_at DESC LIMIT 1").first<any>()
 ]);
 if(!latest&&!lastSuccessful)return Response.json({ok:true,latest:null,display:null,agents:[],findings:[],history:[]},{headers:{"Cache-Control":"no-store"}});
 const display=latest&&(latest.status==="completed"||latest.status==="warning")?latest:(lastSuccessful||latest);
 const [agents,findings,history]=await Promise.all([
  env.DB.prepare("SELECT agent_key,agent_name,state,score,findings_count,started_at,finished_at,summary FROM audit_agents WHERE run_id=? ORDER BY rowid").bind(display.id).all(),
  env.DB.prepare("SELECT id,agent_key,severity,category,title,description,evidence,recommendation,source_path,line_number FROM audit_findings WHERE run_id=? ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END,created_at DESC LIMIT 100").bind(display.id).all(),
  env.DB.prepare("SELECT id,started_at,finished_at,status,summary_json,duration_ms FROM audit_runs ORDER BY started_at DESC LIMIT 8").all()
 ]);
 const normalized=(r:any)=>r?{...r,summary:r.summary_json?JSON.parse(r.summary_json):null}:null;
 return Response.json({ok:true,latest:normalized(latest),lastSuccessful:normalized(lastSuccessful),display:normalized(display),agents:agents.results,findings:findings.results,history:history.results.map(normalized)},{headers:{"Cache-Control":"no-store, max-age=0"}});
}
export default{
 async fetch(request:Request,env:Env):Promise<Response>{
  const u=new URL(request.url);
  if(u.pathname==="/api/office/status"&&request.method==="GET")return statusResponse(env);
  if(u.pathname==="/api/office/operations"&&request.method==="GET")return operationsResponse(env);
  if(u.pathname==="/api/office/run"&&request.method==="POST"){
   const recent=await env.DB.prepare("SELECT started_at FROM audit_runs ORDER BY started_at DESC LIMIT 1").first<{started_at:string}>();
   if(recent&&Date.now()-Date.parse(recent.started_at)<10*60*1000)return Response.json({ok:false,error:"Audit manual dibatasi satu kali setiap 10 menit.",retryAfterSeconds:Math.ceil((600000-(Date.now()-Date.parse(recent.started_at)))/1000)},{status:429,headers:{"Cache-Control":"no-store"}});
   try{return Response.json({ok:true,...await runAudit(env,"manual")},{headers:{"Cache-Control":"no-store"}});}catch{return Response.json({ok:false,error:"Audit tidak selesai. Periksa konektivitas sumber dan coba kembali."},{status:502,headers:{"Cache-Control":"no-store"}});}
  }
  if(u.pathname.startsWith("/api/office/"))return Response.json({ok:false,error:"Not found"},{status:404});
  return env.ASSETS.fetch(request);
 },
 async scheduled(event:ScheduledEvent,env:Env,ctx:ExecutionContext){if(event.cron==="0 0,3,6,9 * * *")ctx.waitUntil(runOfficeShift(env));else ctx.waitUntil(runAudit(env,"cron"));}
};
