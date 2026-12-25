import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { authenticate } from "../../../lib/auth";
import { empty,schema } from "../../../lib/finance";
import { z } from "zod";
export const dynamic="force-dynamic";
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export async function GET(){
 const u=await authenticate((await headers()).get("authorization"),env.FINANCE_OWNER_PASSWORD);if(!u)return reply({error:"กรุณาเข้าสู่ระบบ"},401);
 if(!env.DB)return reply({error:"ฐานข้อมูลยังไม่พร้อม"},503);
 try{const row=await env.DB.prepare("SELECT revision,data,updated_at FROM finance_snapshots WHERE owner_id=?").bind("owner").first<{revision:number,data:string,updated_at:string}>();
 if(!row)return reply({revision:0,data:empty(),updated:null});
 const data=schema.parse(JSON.parse(row.data));return reply({revision:row.revision,data,updated:row.updated_at});
 }catch{return reply({error:"อ่านข้อมูลไม่ได้ กรุณาลองใหม่"},500)}
}
const input=z.object({revision:z.number().int().nonnegative(),data:schema}).strict();
export async function PUT(req:Request){
 const u=await authenticate((await headers()).get("authorization"),env.FINANCE_OWNER_PASSWORD);if(!u)return reply({error:"กรุณาเข้าสู่ระบบ"},401);
 if(!env.DB)return reply({error:"ฐานข้อมูลยังไม่พร้อม"},503);
 const origin=req.headers.get("origin");if(origin!==new URL(req.url).origin)return reply({error:"Origin ไม่ถูกต้อง"},403);
 if(!req.headers.get("content-type")?.includes("application/json"))return reply({error:"ข้อมูลไม่ถูกต้อง"},415);
 try{
 const declared=Number(req.headers.get("content-length")??0);if(declared>500000)return reply({error:"ข้อมูลเกินขนาด"},413);
 const raw=await req.text();if(new TextEncoder().encode(raw).length>500000)return reply({error:"ข้อมูลเกินขนาด"},413);
 const q=input.safeParse(JSON.parse(raw));if(!q.success)return reply({error:"ข้อมูลไม่ผ่านการตรวจสอบ: "+q.error.issues[0]?.message},400);
 const {revision,data}=q.data;const updated=new Date().toISOString();const next=revision+1;
 const result=revision===0?await env.DB.prepare("INSERT INTO finance_snapshots(owner_id,revision,data,updated_at) VALUES(?,?,?,?) ON CONFLICT(owner_id) DO NOTHING").bind("owner",next,JSON.stringify(data),updated).run():await env.DB.prepare("UPDATE finance_snapshots SET revision=?, data=?, updated_at=? WHERE owner_id=? AND revision=?").bind(next,JSON.stringify(data),updated,"owner",revision).run();
 if(result.meta.changes!==1)return reply({error:"ข้อมูลถูกแก้ไขจากอุปกรณ์อื่น กรุณาโหลดล่าสุดก่อนบันทึก"},409);
 return reply({revision:next,data,updated});
 }catch{return reply({error:"บันทึกไม่สำเร็จ กรุณาลองใหม่"},500)}
}
