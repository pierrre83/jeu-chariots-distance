import { getStore } from "@netlify/blobs";
import { Q } from "../../app/api/game/route";

type Player={id:string;name:string;token:string;score:number;answered:number;finished:number;used:number[]};
type Room={code:string;createdAt:string;players:Player[]};
const store=()=>getStore({name:"defi-chariots",consistency:"strong"});
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"cache-control":"no-store"}});
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function order(token:string,id:number,n:number){const a=Array.from({length:n},(_,i)=>i);let seed=hash(`${token}:${id}`);for(let i=n-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function ranking(room:Room){return room.players.map(p=>({id:p.id,name:p.name,score:p.score,answered:p.answered,finished:p.finished})).sort((a,b)=>b.score-a.score||b.answered-a.answered)}
async function readRoom(code:string){return await store().get(`room-${code}`,{type:"json"}) as Room|null}
async function saveRoom(room:Room){await store().setJSON(`room-${room.code}`,room)}

export default async(req:Request)=>{try{
  if(req.method==="GET"){
    const u=new URL(req.url),code=u.searchParams.get("code")||"",token=u.searchParams.get("token")||"",room=await readRoom(code),p=room?.players.find(x=>x.token===token);
    if(!room||!p)return reply({error:"Participant introuvable"},404);
    const available=Q.map((_,i)=>i).filter(i=>!p.used.includes(i)),next=available.length?available[hash(`${token}:question:${p.answered}`)%available.length]:-1,q=next<0?null:Q[next],mix=!q?[]:order(token,next,q[2].length);
    return reply({players:ranking(room),answered:p.answered,total:Q.length,finished:next<0,question:!q?null:{id:next,category:q[0],question:q[1],choices:mix.map(i=>q[2][i])}})
  }
  const b=await req.json() as Record<string,any>;
  if(b.action==="create"){
    let code="";do{code=String(Math.floor(100000+Math.random()*900000))}while(await readRoom(code));
    const token=crypto.randomUUID(),room:Room={code,createdAt:new Date().toISOString(),players:[{id:crypto.randomUUID(),name:String(b.name).slice(0,24),token,score:0,answered:0,finished:0,used:[]}]};await saveRoom(room);return reply({code,token,players:ranking(room)})
  }
  const room=await readRoom(String(b.code));if(!room)return reply({error:"Ce code de partie n’existe pas."},404);
  if(b.action==="join"){
    if(room.players.length>=12)return reply({error:"La partie contient déjà 12 joueurs."},409);const token=crypto.randomUUID();room.players.push({id:crypto.randomUUID(),name:String(b.name).slice(0,24),token,score:0,answered:0,finished:0,used:[]});await saveRoom(room);return reply({token,players:ranking(room)})
  }
  if(b.action==="answer"){
    const p=room.players.find(x=>x.token===b.token),id=Number(b.questionId),q=Q[id];if(!p||!q)return reply({error:"Question ou joueur introuvable"},404);if(p.used.includes(id))return reply({error:"Vous avez déjà répondu à cette question."},409);const mix=order(p.token,id,q[2].length),correct=mix[Number(b.choice)]===q[3];p.used.push(id);p.answered++;p.score+=correct?100:0;p.finished=p.answered>=Q.length?1:0;await saveRoom(room);return reply({correct,explanation:q[4],answered:p.answered,players:ranking(room)})
  }
  return reply({error:"Action inconnue"},400)
}catch(e){return reply({error:e instanceof Error?e.message:"Erreur du serveur"},500)}};
