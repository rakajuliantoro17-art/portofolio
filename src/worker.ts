import { generateAgentBrief, getAIProviderStatus } from "./lib/ai-provider";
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


const REG_SOURCES=[
{key:"kemendikdasmen_jdih",label:"JDIH Kemendikdasmen",url:"https://jdih.kemendikdasmen.go.id/",kind:"official"},
{key:"kemendikdasmen_index",label:"Portal Peraturan Kemendikdasmen",url:"https://paudpedia.kemendikdasmen.go.id/tata-kelola/peraturan",kind:"official"},
{key:"bbpmp_jatim",label:"BBPMP Jawa Timur",url:"https://bbpmpjatim.kemendikdasmen.go.id/feed/",kind:"regional"},
{key:"dindik_jatim",label:"Dinas Pendidikan Jawa Timur",url:"https://www.dindik.jatimprov.go.id/",kind:"provincial"},
{key:"jdih_jatim",label:"JDIH Jawa Timur",url:"https://jdih.jatimprov.go.id/",kind:"official"}
];
const REG_SEEDS=[
{title:"Permendikdasmen Nomor 1 Tahun 2026 — Standar Proses Pendidikan",url:"https://peraturan.bpk.go.id/Details/344196/permendikdasmen-no-1-tahun-2026",date:"2026-01-05",topic:"Pembelajaran",priority:"high",summary:"Mengatur perencanaan pembelajaran, pelaksanaan pembelajaran, dan penilaian proses pembelajaran; berlaku sejak 5 Januari 2026 menurut metadata BPK.",action:"Wakasek Kurikulum menelaah perencanaan, pelaksanaan, asesmen, supervisi, dan pengembangan kompetensi guru. Verifikasi naskah lengkap dan ketentuan peralihan."},
{title:"Permendikdasmen Nomor 6 Tahun 2026 — Budaya Sekolah Aman dan Nyaman",url:"https://peraturan.bpk.go.id/Details/345185/permendikdasmen-no-6-tahun-2026",date:"2026-01-09",topic:"Sekolah aman",priority:"high",summary:"Mengatur budaya sekolah aman dan nyaman, pelindungan fisik, kesejahteraan psikologis, keamanan sosiokultural, dan keamanan digital; berlaku sejak 9 Januari 2026 menurut metadata BPK.",action:"Kepala Sekolah, Kesiswaan, BK, dan wali kelas menelaah SOP pencegahan, pelaporan, pelindungan identitas, dukungan korban, dan pemantauan."}
];
function regText(s:string){return s.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/\s+/g," ").trim();}
function regClass(title:string,body:string,kind:string){const t=(title+" "+body).toLowerCase();let topic="Umum",owner="Kepala Sekolah dan unit terkait",action="Tinjau naskah resmi, relevansi untuk SMA, penanggung jawab, tenggat, dan bukti implementasi.",priority=kind==="provincial"||kind==="regional"?"medium":"info";
if(/kurikulum|pembelajaran|asesmen|standar proses|standar isi/.test(t)){topic="Pembelajaran";owner="Wakasek Kurikulum dan guru";action="Telaah kurikulum operasional, perencanaan pembelajaran, asesmen, supervisi, dan pengembangan guru.";}
else if(/sekolah aman|kekerasan|perundungan|perlindungan anak|budaya sekolah/.test(t)){topic="Sekolah aman";owner="Kepala Sekolah, Kesiswaan, BK";action="Telaah SOP pencegahan, pelaporan, perlindungan identitas, dukungan korban, dan keamanan digital.";}
else if(/sarana|prasarana|bangunan|laboratorium/.test(t)){topic="Sarpras";owner="Wakasek Sarpras";action="Petakan kewajiban fasilitas, keselamatan, pemeliharaan, inventaris, dan pendanaan.";}
else if(/bosp|bos|pengadaan|belanja barang|keuangan/.test(t)){topic="Keuangan";owner="Kepala Sekolah dan bendahara";action="Periksa komponen belanja, pengadaan, bukti transaksi, pelaporan, dan tenggat.";}
else if(/dapodik|data pokok pendidikan/.test(t)){topic="Dapodik";owner="Operator Dapodik dan Tata Usaha";action="Periksa periode pemutakhiran, validasi, sinkronisasi, dan penanggung jawab.";}
else if(/spmb|ppdb|penerimaan murid/.test(t)){topic="SPMB";owner="Panitia SPMB dan Kesiswaan";action="Periksa jalur, persyaratan, jadwal, kuota, pengumuman, dan dokumentasi.";}
if(/wajib|paling lambat|cut.off|segera|mulai berlaku|berlaku sejak/.test(t))priority="high";return{topic,owner,action,priority};}
async function saveReg(env:Env,x:any){const c=regClass(x.title,x.body||"",x.kind||"official"),fingerprint=x.url.toLowerCase().replace(/[?#].*$/,"");await env.DB.prepare("INSERT OR IGNORE INTO regulatory_items (id,source_key,source_label,title,url,source_url,published_at,discovered_at,doc_type,topic,priority,summary,recommended_action,owner_unit,status,fingerprint,metadata_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(uid(),x.sourceKey,x.sourceLabel,clip(x.title,320),x.url,x.sourceUrl,x.date||null,now(),x.docType||"Informasi kebijakan",x.topic||c.topic,x.priority||c.priority,clip(x.summary||x.title,900),clip(x.action||c.action,900),c.owner,"needs_review",fingerprint,JSON.stringify({sourceKind:x.kind||"official"})).run();}
function regCandidates(source:any,html:string){const out:any[]=[];let m;const items=/<item\b[\s\S]*?<\/item>/gi;while((m=items.exec(html))!==null){const b=m[0],title=regText((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||""),url=regText((b.match(/<link[^>]*>([\s\S]*?)<\/link>/i)||[])[1]||""),date=regText((b.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)||[])[1]||""),body=regText((b.match(/<description[^>]*>([\s\S]*?)<\/description>/i)||[])[1]||"");if(title&&url.startsWith("https://"))out.push({title,url,date:date&&!isNaN(Date.parse(date))?new Date(date).toISOString():null,body,docType:"Informasi kebijakan"});}
if(!out.length){const a=/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;while((m=a.exec(html))!==null){const title=regText(m[2]);if(title.length<12||title.length>300)continue;let url;try{url=new URL(m[1],source.url).toString();}catch{continue;}if(url.startsWith("https://"))out.push({title,url,body:"",date:null,docType:/\.pdf/i.test(url)?"Dokumen PDF":"Informasi kebijakan"});}}return out;}
async function scanRegulations(env:Env){const id=uid(),started=now(),results:any[]=[];await env.DB.prepare("INSERT INTO regulatory_scans (id,started_at,status,source_count) VALUES (?,?,?,?)").bind(id,started,"running",REG_SOURCES.length).run();
for(const s of REG_SOURCES){let status="ok",count=0,note="Sumber terbaca.";try{const r=await requestText(s.url,{"User-Agent":"Raka-AI-Agent-Office/1.2","Accept":"text/html,application/rss+xml,application/xml"},10000);if(!r.ok){status="error";note="HTTP "+r.status;}else{for(const x of regCandidates(s,r.body).slice(0,20)){if(!/(permendikdasmen|permendikbud|peraturan menteri|keputusan menteri|surat edaran|juknis|petunjuk teknis|standar proses|standar isi|bosp|dapodik|kurikulum|asesmen|sekolah aman|budaya sekolah|sarana prasarana|spmb|pendidikan)/i.test(x.title+" "+x.body))continue;await saveReg(env,{...x,sourceKey:s.key,sourceLabel:s.label,sourceUrl:s.url,kind:s.kind});count++;}if(!count)note="Tidak ditemukan tautan kebijakan yang lolos penyaringan.";}}catch{status="error";note="Sumber tidak dapat diakses.";}results.push({source_key:s.key,source_label:s.label,source_url:s.url,status,items_detected:count,note});}
for(const x of REG_SEEDS)await saveReg(env,{...x,sourceKey:"verified_baseline",sourceLabel:"Database Peraturan BPK RI",sourceUrl:x.url,kind:"official",docType:"Permendikdasmen"});
const errors=results.filter(x=>x.status==="error").length,finished=now(),status=errors===results.length?"failed":errors?"partial":"completed";await env.DB.prepare("UPDATE regulatory_scans SET finished_at=?,status=?,results_json=? WHERE id=?").bind(finished,status,JSON.stringify(results),id).run();return{scanId:id,startedAt:started,finishedAt:finished,status,results};}

const KPI_SOURCES=[
{key:"academic_visits",label:"Akademik · statistik kunjungan",url:TARGET+"/api/akademik?op=stats",kind:"visits"},
{key:"kesiswaan_visits",label:"Kesiswaan · statistik kunjungan",url:TARGET+"/api/kesiswaan?op=stats",kind:"visits"},
{key:"kesiswaan_public",label:"Kesiswaan · KPI agregat publik",url:TARGET+"/api/kesiswaan?op=dashboard&periode=tahun",kind:"kesiswaan"},
{key:"sarpras_public",label:"Sarpras · ringkasan publik terverifikasi",url:TARGET+"/api/sarpras-data?op=public-summary",kind:"sarpras"}
];
function numeric(value:any):number{const n=Number(value);return Number.isFinite(n)?n:0;}
function normalizeKpi(source:any,payload:any):any{
if(!payload||payload.success!==true)return{status:"unavailable",metrics:null,note:"Endpoint belum menyediakan agregat publik."};
if(source.kind==="visits"){if(payload.configured===false||!payload.data)return{status:"unavailable",metrics:null,note:"Penghitung statistik belum dikonfigurasi atau belum menerbitkan data."};const perPage={};for(const [key,value] of Object.entries(payload.data.perPage||{}))perPage[key]=numeric(value);return{status:"ok",metrics:{totalVisits:numeric(payload.data.total),perPage,labels:payload.data.labels||{}},note:"Agregat kunjungan publik."};}
if(source.kind==="kesiswaan"){const k=payload.data&&payload.data.kpi;if(!k)return{status:"unavailable",metrics:null,note:"KPI agregat Kesiswaan belum tersedia."};return{status:"ok",metrics:{total:numeric(k.total),siswaTerlibat:numeric(k.siswaTerlibat),totalSiswa:numeric(k.totalSiswa),totalPoin:numeric(k.totalPoin),perluPembinaan:numeric(k.perluPembinaan),bulanIni:numeric(k.bulanIni),bulanLalu:numeric(k.bulanLalu),beratPeriode:numeric(k.beratPeriode)},note:"Hanya KPI agregat; rincian kelas dan catatan individual tidak disimpan."};}
if(source.kind==="sarpras"){const d=payload.data;if(!d||!d.updatedAt)return{status:"unavailable",metrics:null,note:"Ringkasan publik belum dipublikasikan oleh pengelola Sarpras."};return{status:"ok",metrics:{aset:numeric(d.aset),ruangan:numeric(d.ruangan),baik:numeric(d.baik),perluPerbaikan:numeric(d.perluPerbaikan),rusakBerat:numeric(d.rusakBerat),belumDinilai:numeric(d.belumDinilai),perluPenanganan:numeric(d.perluPenanganan),indeksKesehatan:d.indeksKesehatan==null?null:numeric(d.indeksKesehatan),tiketTerbuka:numeric(d.tiketTerbuka),sourceUpdatedAt:d.updatedAt},note:"Ringkasan publik yang diterbitkan pengelola; tanpa identitas atau rincian transaksi."};}
return{status:"unavailable",metrics:null,note:"Jenis KPI tidak dikenali."};
}
async function makeKpiInsights(env:Env,source:any,metrics:any,previous:any,capturedAt:string):Promise<void>{
const day=capturedAt.slice(0,10),items=[],add=(priority:string,slug:string,title:string,message:string,evidence:any)=>items.push({priority,slug,title,message,evidence});
if(source.kind==="visits"){const current=numeric(metrics.totalVisits),before=previous?numeric(previous.totalVisits):null;if(before!==null&&current>before)add("info","visit-growth","Aktivitas kunjungan bertambah","Tercatat "+(current-before).toLocaleString("id-ID")+" kunjungan baru sejak snapshot sebelumnya.",{sebelumnya:before,sekarang:current,selisih:current-before});if(before!==null&&current<before)add("info","counter-reset","Penghitung kunjungan berubah","Angka kumulatif lebih rendah dari snapshot sebelumnya. Periksa kemungkinan reset atau perubahan sumber penghitung.",{sebelumnya:before,sekarang:current});}
if(source.kind==="kesiswaan"){const before=previous?numeric(previous.total):null;if(before!==null&&metrics.total>before)add("info","record-growth","Catatan agregat bertambah","Jumlah catatan pelanggaran agregat bertambah "+(metrics.total-before)+" sejak snapshot sebelumnya. Tinjau konteks dan kualitas pencatatan sebelum menarik kesimpulan.",{sebelumnya:before,sekarang:metrics.total,selisih:metrics.total-before});if(metrics.perluPembinaan>0)add("medium","coaching-followup","Ada agregat yang memerlukan tindak lanjut pembinaan",metrics.perluPembinaan+" siswa masuk indikator pembinaan pada ringkasan publik. Ini bukan identifikasi individu; tindak lanjut harus melalui petugas berwenang.",{perluPembinaan:metrics.perluPembinaan});}
if(source.kind==="sarpras"){if(metrics.perluPenanganan>0)add("medium","asset-attention","Aset memerlukan perhatian",metrics.perluPenanganan+" unit aset tercatat perlu penanganan pada ringkasan publik. Prioritaskan verifikasi kondisi fisik dan rencana pemeliharaan.",{perluPenanganan:metrics.perluPenanganan,rusakBerat:metrics.rusakBerat,perluPerbaikan:metrics.perluPerbaikan});if(metrics.belumDinilai>0)add("info","asset-unassessed","Masih ada aset belum dinilai",metrics.belumDinilai+" unit belum memiliki penilaian kondisi pada ringkasan publik.",{belumDinilai:metrics.belumDinilai});}
for(const item of items){const dedupe=source.key+":"+item.slug+":"+day;await env.DB.prepare("INSERT OR IGNORE INTO agent_insights (id,module_key,created_at,priority,title,message,evidence_json,mode,source_url,dedupe_key) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(uid(),source.key,capturedAt,item.priority,item.title,item.message,JSON.stringify(item.evidence),"rule-based",source.url,dedupe).run();}
}
async function collectPublicKpis(env:Env):Promise<any[]>{
const capturedAt=now();return await Promise.all(KPI_SOURCES.map(async source=>{let normalized;try{const response=await requestText(source.url,{"User-Agent":"Raka-AI-Agent-Office/1.1","Accept":"application/json"},9000);normalized=response.ok?normalizeKpi(source,JSON.parse(response.body)):{status:"error",metrics:null,note:"Endpoint publik merespons HTTP "+response.status+"."};}catch{normalized={status:"error",metrics:null,note:"Sumber KPI publik sementara tidak dapat dibaca."};}
const previousRow=await env.DB.prepare("SELECT metrics_json FROM kpi_snapshots WHERE module_key=? AND status='ok' ORDER BY captured_at DESC LIMIT 1").bind(source.key).first<{metrics_json:string}>();const previous=previousRow?JSON.parse(previousRow.metrics_json):null;
await env.DB.prepare("INSERT INTO kpi_snapshots (id,module_key,source_label,source_url,captured_at,status,metrics_json,note) VALUES (?,?,?,?,?,?,?,?)").bind(uid(),source.key,source.label,source.url,capturedAt,normalized.status,normalized.metrics?JSON.stringify(normalized.metrics):null,normalized.note).run();
if(normalized.status==="ok")await makeKpiInsights(env,source,normalized.metrics,previous,capturedAt);
return{module_key:source.key,source_label:source.label,source_url:source.url,captured_at:capturedAt,status:normalized.status,metrics:normalized.metrics,note:normalized.note};}));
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
 const execute=(key:string,fn:(f:Finding[])=>string)=>{const startedAt=now(),findings:Finding[]=[];let summary="",runtimeError=false;try{summary=fn(findings);}catch(e){runtimeError=true;findings.push({severity:"medium",category:"agent-runtime",title:"Pemeriksaan agen tidak lengkap",description:"Agen tidak dapat menyelesaikan seluruh pemeriksaan.",evidence:clip(String(e),120),recommendation:"Periksa log eksekusi agen dan ulangi audit."});}const def=AGENT_DEFS.find(x=>x[0]===key)!;out.push({id:key,name:def[1],role:def[2],state:runtimeError?"error":findings.some(f=>f.severity==="high"||f.severity==="critical")?"warning":"completed",score:scoreFor(findings),summary,findings,startedAt,finishedAt:now()});};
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
  const finished=now(),summary={score:Math.max(0,100-counts.critical*30-counts.high*16-counts.medium*8-counts.low*3),totalAgents:agents.length,completedAgents:agents.filter(a=>a.state==="completed").length,warningAgents:agents.filter(a=>a.state==="warning").length,errorAgents:agents.filter(a=>a.state==="error").length,totalFindings:findings.length,...counts,siteStatus:site.status,repository:OWNER+"/"+REPO,branch:snapshot.branch,commit:snapshot.commit,source:"public-read-only",trigger:source};
  const batch:D1PreparedStatement[]=[env.DB.prepare("UPDATE audit_runs SET finished_at=?,status=?,repo_commit=?,summary_json=?,duration_ms=? WHERE id=?").bind(finished,site.ok&&summary.errorAgents===0?"completed":"warning",snapshot.commit,JSON.stringify(summary),Date.parse(finished)-Date.parse(started),runId)];
  for(const a of agents)batch.push(env.DB.prepare("INSERT INTO audit_agents (id,run_id,agent_key,agent_name,state,score,findings_count,started_at,finished_at,summary,details_json) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(uid(),runId,a.id,a.name,a.state,a.score,a.findings.length,a.startedAt,a.finishedAt,a.summary,JSON.stringify({role:a.role})));
  for(const f of findings)batch.push(env.DB.prepare("INSERT INTO audit_findings (id,run_id,agent_key,severity,category,title,description,evidence,recommendation,source_path,line_number) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(uid(),runId,f.agentKey,f.severity,f.category,f.title,f.description,f.evidence||null,f.recommendation,f.sourcePath||null,f.lineNumber||null));
  await env.DB.batch(batch);return{runId,summary};
 }catch(e){await env.DB.prepare("UPDATE audit_runs SET finished_at=?,status='failed',summary_json=? WHERE id=?").bind(now(),JSON.stringify({error:"Audit runner gagal. Periksa ketersediaan GitHub/portal dan ulangi."}),runId).run();throw e;}
}
async function runAiAgent(env:Env,agentKey:string){
 const definition=AGENT_DEFS.find(x=>x[0]===agentKey);
 if(!definition)throw new Error("unknown_agent");
 const started=Date.now(),startedAt=now(),id=uid();
 const latest=await env.DB.prepare("SELECT id,status FROM audit_runs WHERE status IN ('completed','warning') ORDER BY started_at DESC LIMIT 1").first<any>();
 if(!latest)throw new Error("no_completed_audit");
 const [agent,findings,kpis]=await Promise.all([
  env.DB.prepare("SELECT agent_name,state,score,summary FROM audit_agents WHERE run_id=? AND agent_key=? LIMIT 1").bind(latest.id,agentKey).first<any>(),
  env.DB.prepare("SELECT severity,title,description,recommendation FROM audit_findings WHERE run_id=? AND agent_key=? ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END LIMIT 8").bind(latest.id,agentKey).all(),
  env.DB.prepare("SELECT module_key,status,metrics_json,note FROM kpi_snapshots WHERE captured_at IN (SELECT MAX(captured_at) FROM kpi_snapshots GROUP BY module_key) ORDER BY module_key").all()
 ]);
 const context={auditStatus:latest.status,agent:agent||null,findings:findings.results,kpis:kpis.results.map((x:any)=>({module:x.module_key,status:x.status,metrics:x.metrics_json?JSON.parse(x.metrics_json):null,note:x.note}))};
 const system="Anda adalah "+definition[1]+" pada AI Agent Office. Peran organisasi: "+definition[2]+". Analisis hanya konteks terstruktur yang diberikan. Jangan mengarang fakta, angka, atau bukti. Bedakan fakta, indikasi, asumsi, dan rekomendasi. Jangan menyatakan audit heuristik sebagai sertifikasi keamanan. Jangan meminta atau memproses data pribadi. Berikan laporan ringkas dalam bahasa Indonesia dengan bagian: Ringkasan, Bukti, Risiko/Keterbatasan, Rekomendasi, Prioritas tindak lanjut. Tidak boleh melakukan tindakan eksternal.";
 const prompt="Susun laporan kerja untuk satu siklus audit berdasarkan konteks berikut. Jika data kosong/tidak tersedia, nyatakan secara eksplisit.\n\n"+JSON.stringify(context);
 let result:any=null,errorCode:string|null=null,status="error";
 try{
  result=await generateAgentBrief(env,system,prompt);status="completed";
  await env.DB.prepare("INSERT INTO ai_provider_runs (id,agent_key,provider,model,status,started_at,finished_at,latency_ms,input_tokens,output_tokens,result_text,error_code) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,agentKey,result.provider,result.model,status,startedAt,now(),Date.now()-started,result.inputTokens,result.outputTokens,result.text,null).run();
  return{id,agentKey,provider:result.provider,model:result.model,output:result.text,latencyMs:Date.now()-started,inputTokens:result.inputTokens,outputTokens:result.outputTokens};
 }catch(error){
  errorCode=error instanceof Error?error.message.slice(0,100):"ai_provider_error";
  const primary=getAIProviderStatus(env).primary;
  await env.DB.prepare("INSERT INTO ai_provider_runs (id,agent_key,provider,model,status,started_at,finished_at,latency_ms,error_code) VALUES (?,?,?,?,?,?,?,?,?)").bind(id,agentKey,primary,primary==="gemini"?(env.GEMINI_MODEL||"gemini-3.8-flash"):primary==="claude"?(env.ANTHROPIC_MODEL||"claude-sonnet-5-6"):(env.OPENAI_MODEL||"gpt-6.3-astra"),status,startedAt,now(),Date.now()-started,errorCode).run();
  throw error;
 }
}
function secureTokenEqual(a:string,b:string){
 if(a.length!==b.length)return false;
 let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0;
}
async function statusResponse(env:Env){
 const [latest,lastSuccessful,regulationRows,regulatoryScan]=await Promise.all([
  env.DB.prepare("SELECT id,started_at,finished_at,status,target_url,repo_commit,summary_json,duration_ms FROM audit_runs ORDER BY started_at DESC LIMIT 1").first<any>(),
  env.DB.prepare("SELECT id,started_at,finished_at,status,target_url,repo_commit,summary_json,duration_ms FROM audit_runs WHERE status='completed' ORDER BY started_at DESC LIMIT 1").first<any>(),
  env.DB.prepare("SELECT id,source_key,source_label,title,url,source_url,published_at,discovered_at,doc_type,topic,priority,summary,recommended_action,owner_unit,status,fingerprint FROM regulatory_items ORDER BY discovered_at DESC LIMIT 60").all(),
  env.DB.prepare("SELECT id,started_at,finished_at,status,source_count,results_json FROM regulatory_scans ORDER BY started_at DESC LIMIT 1").first<any>()
 ]);
 if(!latest&&!lastSuccessful)return Response.json({ok:true,latest:null,lastSuccessful:null,display:null,agents:[],findings:[],history:[],kpis:[],insights:[],regulations:regulationRows.results,regulatoryScan:regulatoryScan?{...regulatoryScan,results_json:regulatoryScan.results_json?JSON.parse(regulatoryScan.results_json):[]}:null},{headers:{"Cache-Control":"no-store"}});
 const display=latest&&(latest.status==="completed"||latest.status==="warning")?latest:(lastSuccessful||latest);
 const [agents,findings,history,kpiRows,insightRows]=await Promise.all([
  env.DB.prepare("SELECT agent_key,agent_name,state,score,findings_count,started_at,finished_at,summary FROM audit_agents WHERE run_id=? ORDER BY rowid").bind(display.id).all(),
  env.DB.prepare("SELECT id,agent_key,severity,category,title,description,evidence,recommendation,source_path,line_number FROM audit_findings WHERE run_id=? ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END,created_at DESC LIMIT 100").bind(display.id).all(),
  env.DB.prepare("SELECT id,started_at,finished_at,status,summary_json,duration_ms FROM audit_runs ORDER BY started_at DESC LIMIT 8").all(),
  env.DB.prepare("SELECT s.module_key,s.source_label,s.source_url,s.captured_at,s.status,s.metrics_json,s.note FROM kpi_snapshots s JOIN (SELECT module_key,MAX(captured_at) AS captured_at FROM kpi_snapshots GROUP BY module_key) latest ON latest.module_key=s.module_key AND latest.captured_at=s.captured_at ORDER BY s.module_key").all(),
  env.DB.prepare("SELECT id,module_key,created_at,priority,title,message,evidence_json,mode,source_url FROM agent_insights ORDER BY created_at DESC LIMIT 12").all()
 ]);
 const normalized=(r:any)=>r?{...r,summary:r.summary_json?JSON.parse(r.summary_json):null}:null;
 return Response.json({ok:true,latest:normalized(latest),lastSuccessful:normalized(lastSuccessful),display:normalized(display),agents:agents.results,findings:findings.results,history:history.results.map(normalized),kpis:kpiRows.results.map((x:any)=>({...x,metrics:x.metrics_json?JSON.parse(x.metrics_json):null})),insights:insightRows.results.map((x:any)=>({...x,evidence:x.evidence_json?JSON.parse(x.evidence_json):null})),regulations:regulationRows.results,regulatoryScan:regulatoryScan?{...regulatoryScan,results_json:regulatoryScan.results_json?JSON.parse(regulatoryScan.results_json):[]}:null},{headers:{"Cache-Control":"no-store, max-age=0"}});
}
export default{
 async fetch(request:Request,env:Env):Promise<Response>{
  const u=new URL(request.url);
  if(u.pathname==="/api/office/status"&&request.method==="GET")return statusResponse(env);
  if(u.pathname==="/api/office/ai/status"&&request.method==="GET")return Response.json({ok:true,...getAIProviderStatus(env)},{headers:{"Cache-Control":"no-store"}});
  if(u.pathname==="/api/office/ai/run"&&request.method==="POST"){
   const expected=typeof env.AI_OFFICE_ADMIN_TOKEN==="string"?env.AI_OFFICE_ADMIN_TOKEN:"";
   const supplied=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
   if(!expected)return Response.json({ok:false,error:"AI Office admin token belum dikonfigurasi."},{status:503,headers:{"Cache-Control":"no-store"}});
   if(!secureTokenEqual(expected,supplied))return Response.json({ok:false,error:"Unauthorized."},{status:401,headers:{"Cache-Control":"no-store"}});
   let body:any={};try{body=await request.json();}catch{return Response.json({ok:false,error:"Body JSON tidak valid."},{status:400});}
   if(typeof body.agentKey!=="string")return Response.json({ok:false,error:"agentKey wajib diisi."},{status:400});
   const dayCount=await env.DB.prepare("SELECT COUNT(*) AS total FROM ai_provider_runs WHERE started_at>=datetime('now','start of day')").first<any>();
   if(Number(dayCount?.total||0)>=24)return Response.json({ok:false,error:"Batas eksekusi AI harian tercapai (24 run UTC)."},{status:429,headers:{"Cache-Control":"no-store"}});
   const recentAgent=await env.DB.prepare("SELECT started_at FROM ai_provider_runs WHERE agent_key=? ORDER BY started_at DESC LIMIT 1").bind(body.agentKey).first<any>();
   if(recentAgent&&Date.now()-Date.parse(recentAgent.started_at)<120000)return Response.json({ok:false,error:"Agent ini baru saja dijalankan. Coba kembali setelah 2 menit."},{status:429,headers:{"Cache-Control":"no-store"}});
   try{return Response.json({ok:true,...await runAiAgent(env,body.agentKey)},{headers:{"Cache-Control":"no-store"}});}
   catch(error){const code=error instanceof Error?error.message:"ai_run_failed";return Response.json({ok:false,error:code==="no_completed_audit"?"Belum ada audit selesai untuk dianalisis.":code==="no_ai_provider_configured"?"Belum ada provider AI yang dikonfigurasi.":"Eksekusi AI gagal. Periksa konfigurasi provider dan log operasional."},{status:code==="unknown_agent"?404:502,headers:{"Cache-Control":"no-store"}});}
  }
  if(u.pathname==="/api/office/regulations/scan"&&request.method==="POST"){const recent=await env.DB.prepare("SELECT started_at FROM regulatory_scans ORDER BY started_at DESC LIMIT 1").first<{started_at:string}>();if(recent&&Date.now()-Date.parse(recent.started_at)<15*60*1000)return Response.json({ok:false,error:"Pemindaian manual dibatasi satu kali setiap 15 menit."},{status:429,headers:{"Cache-Control":"no-store"}});try{return Response.json({ok:true,...await scanRegulations(env)},{headers:{"Cache-Control":"no-store"}});}catch{return Response.json({ok:false,error:"Pemindaian regulasi gagal."},{status:502,headers:{"Cache-Control":"no-store"}});}}
  if(u.pathname==="/api/office/run"&&request.method==="POST"){
   const recent=await env.DB.prepare("SELECT started_at FROM audit_runs ORDER BY started_at DESC LIMIT 1").first<{started_at:string}>();
   if(recent&&Date.now()-Date.parse(recent.started_at)<10*60*1000)return Response.json({ok:false,error:"Audit manual dibatasi satu kali setiap 10 menit.",retryAfterSeconds:Math.ceil((600000-(Date.now()-Date.parse(recent.started_at)))/1000)},{status:429,headers:{"Cache-Control":"no-store"}});
   try{const audit=await runAudit(env,"manual");const kpis=await collectPublicKpis(env).catch(()=>[]);return Response.json({ok:true,...audit,kpis},{headers:{"Cache-Control":"no-store"}});}catch{return Response.json({ok:false,error:"Audit tidak selesai. Periksa konektivitas sumber dan coba kembali."},{status:502,headers:{"Cache-Control":"no-store"}});}
  }
  if(u.pathname.startsWith("/api/office/"))return Response.json({ok:false,error:"Not found"},{status:404});
  return env.ASSETS.fetch(request);
 },
 async scheduled(_event:ScheduledEvent,env:Env,ctx:ExecutionContext){ctx.waitUntil(Promise.allSettled([runAudit(env,"cron"),collectPublicKpis(env),scanRegulations(env)]));}
};
