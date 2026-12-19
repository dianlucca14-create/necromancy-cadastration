import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
const $ = s => document.querySelector(s);
const configured = firebaseConfig.apiKey !== "COLE_SUA_API_KEY" && firebaseConfig.projectId !== "SEU-PROJETO";
const loginArea=$("#login-area"), dashboard=$("#dashboard"), rows=$("#entries"), filter=$("#filter");
let auth,db,cache=[];
function msg(el,t,error=false){el.textContent=t;el.className=error?"message error":"message";}
function render(){
 const term=filter.value.trim().toLowerCase(), list=cache.filter(x=>x.nickname.toLowerCase().includes(term));
 rows.replaceChildren();
 if(!list.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.textContent=cache.length?"Nenhum resultado encontrado.":"Nenhum cadastro recebido ainda.";tr.append(td);rows.append(tr);return;}
 for(const item of list){
  const tr=document.createElement("tr"),nick=document.createElement("td"),vote=document.createElement("td"),date=document.createElement("td"),pill=document.createElement("span");
  nick.textContent=item.nickname;pill.className=`vote-pill ${item.vote==="SIM"?"sim":"nao"}`;pill.textContent=item.vote;vote.append(pill);
  date.textContent=item.createdAt?item.createdAt.toLocaleString("pt-BR"):"—";tr.append(nick,vote,date);rows.append(tr);
 }
}
async function load(){
 msg($("#dashboard-message"),"Atualizando registros...");
 try{
  const snap=await getDocs(query(collection(db,"cadastros"),orderBy("createdAt","desc")));
  cache=snap.docs.map(d=>{const x=d.data();return{nickname:String(x.nickname||""),vote:String(x.vote||""),createdAt:x.createdAt?.toDate?.()||null};});
  $("#total").textContent=cache.length;$("#yes").textContent=cache.filter(x=>x.vote==="SIM").length;$("#no").textContent=cache.filter(x=>x.vote==="NÃO").length;render();msg($("#dashboard-message"),"Lista atualizada.");
 }catch(e){console.error(e);msg($("#dashboard-message"),"Falha ao carregar. Confira as regras do Firestore.",true);}
}
if(!configured){msg($("#login-message"),"Configure firebase-config.js seguindo o guia de instalação.",true);$("#login-form button").disabled=true;}
else{
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
 onAuthStateChanged(auth,user=>{
  const ok=!!(user&&user.emailVerified);loginArea.hidden=ok;dashboard.hidden=!ok;
  if(user&&!user.emailVerified){msg($("#login-message"),"Verifique o e-mail da conta administrativa.");signOut(auth);}
  if(ok)load();
 });
 $("#login-form").addEventListener("submit",async e=>{e.preventDefault();try{await signInWithEmailAndPassword(auth,$("#email").value.trim(),$("#password").value);}catch(err){console.error(err);msg($("#login-message"),"Não foi possível entrar. Confira os dados e a verificação do e-mail.",true);}});
 $("#logout").addEventListener("click",()=>signOut(auth));$("#refresh").addEventListener("click",load);filter.addEventListener("input",render);
}
