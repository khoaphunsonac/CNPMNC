// Chạy: node kiem-tra.js   (kiểm tra dữ liệu trước khi đưa lên web)
const fs=require("fs"),vm=require("vm"),path=require("path"),cp=require("child_process");
const R=f=>fs.readFileSync(path.join(__dirname,f),"utf8"),err=[],warn=[];
const c={window:{}};vm.createContext(c);vm.runInContext(R("config.js"),c);const S=c.window.SITE;
const {EXAMS,FLASH}=vm.runInContext(R("cau-hoi.js")+"\n;({EXAMS,FLASH})",c);
const L="ABCDEF",norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\W+/g,"");
if(!/^[a-z0-9-]+$/.test(S.key))err.push("config: key chỉ gồm chữ thường, số, gạch ngang");
if(S.thi&&!Date.parse(S.thi))err.push("config: thi không phải ngày giờ hợp lệ");
if(S.thi&&!/(Z|[+-]\d\d:\d\d)$/.test(S.thi))err.push("config: thi thiếu múi giờ, ví dụ +07:00");
if(S.key==="mon-mau"||S.ten==="Tên môn học")err.push("config: chưa thay key hoặc tên môn");
if(!EXAMS.length)err.push("cau-hoi: chưa có đề nào");
const ids=new Set(),seen=new Map();let n=0,u=0,k=0;
EXAMS.forEach(e=>{if(ids.has(e.id)||["mix","wrong","unsure","retry"].includes(e.id))err.push("id đề bị trùng: "+e.id);ids.add(e.id);
 e.qs.forEach((q,i)=>{n++;const at=`${e.id} câu ${i+1}`,o=q[1],f=q[4]||"";
  if(!q[0]||!Array.isArray(o)||o.length<2||o.length>6){err.push(at+": thiếu câu hỏi hoặc số phương án không phải 2–6");return;}
  const a=L.indexOf(q[2]);if(!/^[A-F]$/.test(q[2])||a>=o.length)err.push(at+": đáp án không hợp lệ ("+q[2]+")");
  if(o.some(x=>!String(x).trim()))err.push(at+": có phương án trống");
  if(new Set(o).size<o.length)err.push(at+": hai phương án giống nhau");
  if(!q[3])warn.push(at+": chưa có căn cứ");
  if(f==="u")u++;else if(/^k:[A-F]$/.test(f)){k++;const r=L.indexOf(f[2]);if(r===a||r>=o.length)err.push(at+": cờ "+f+" trùng đáp án hoặc ngoài phạm vi");}else if(f)err.push(at+": cờ lạ "+f);
  const key=norm(q[0]),old=seen.get(key),ans=norm(String(o[a]||""));
  if(old&&old.ans!==ans)warn.push(`${at}: trùng câu hỏi với ${old.at} nhưng đáp án khác nhau, cần xem lại`);else if(!old)seen.set(key,{at,ans});});});
const fid=new Set();FLASH.forEach(s=>{if(fid.has(s.id))err.push("id bộ thẻ bị trùng: "+s.id);fid.add(s.id);if(!s.cards.length)err.push(s.id+": bộ thẻ trống");s.cards.forEach((x,i)=>{if(!x[0]||!x[1])err.push(`${s.id} thẻ ${i+1}: thiếu nội dung`);});});
const kt=R("on-tap-kien-thuc.html"),html=kt.match(/ id="[^"]+"/g)||[];
html.filter((x,i)=>html.indexOf(x)!==i).forEach(x=>err.push("trang kiến thức: trùng"+x));
const ch=[...kt.matchAll(/<section class="chap" id="c(\d+)" data-chap="(\d+)"/g)];
ch.forEach((m,i)=>{if(+m[1]!==i+1||+m[2]!==i+1)err.push("trang kiến thức: số chương phải liên tục từ 1 (lỗi ở c"+m[1]+")");});
if(!ch.length)err.push("trang kiến thức: chưa có chương nào");
["cau-hoi.js","on-tap-kien-thuc.html"].forEach(f=>{if(R(f).includes("VÍ DỤ"))err.push(f+": còn nội dung mẫu VÍ DỤ");});
try{const t=cp.execSync("git -c core.quotepath=off ls-files",{cwd:__dirname,stdio:["ignore","pipe","ignore"]}).toString().split("\n").filter(x=>/\.(pdf|docx?|pptx?)$/i.test(x));if(t.length)err.push("git đang theo dõi tài liệu gốc: "+t.join(", "));}catch(e){}
console.log(`${EXAMS.length} đề, ${n} câu (${u} chưa chắc, ${k} lệch đáp án tham khảo), ${FLASH.reduce((a,s)=>a+s.cards.length,0)} thẻ, ${ch.length} chương`);
warn.forEach(x=>console.log("Lưu ý:",x));err.forEach(x=>console.log("LỖI:",x));
console.log(err.length?`${err.length} lỗi`:"Không có lỗi");process.exitCode=err.length?1:0;
