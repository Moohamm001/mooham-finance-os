import { z } from "zod";

export const expenses=["อาหาร/เครื่องดื่ม","ของใช้ส่วนตัว","เดินทาง","ที่พัก/บิล","ซอฟต์แวร์/เรียนรู้","รถ/สุขภาพ/ไม่ประจำ","ความสุข","อื่นๆ"] as const;
export const incomes=["เงินเดือนสุทธิ","ดอกเบี้ยเดิม","Affiliate","Digital Products","Content/Sponsorship","เงินปันผล/ดอกเบี้ยลงทุนใหม่","รายได้บริการ","อื่นๆ"] as const;
export const passiveSources=new Set<string>(["Affiliate","Digital Products","Content/Sponsorship","เงินปันผล/ดอกเบี้ยลงทุนใหม่"]);
const money=z.number().int().min(0).max(100000000000);
const pos=z.number().finite().positive().max(1000000000);
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{const d=new Date(s+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s},"วันที่ไม่ถูกต้อง");
const month=z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const id=z.string().min(1).max(80);
const note=z.string().max(240);
const tx=z.object({id,date,type:z.enum(["expense","income"]),category:z.string().min(1).max(50),cents:money.positive(),note}).strict().superRefine((v,c)=>{if(!(v.type==="expense"?expenses:incomes).includes(v.category as never)) c.addIssue({code:"custom",message:"หมวดไม่ถูกต้อง"})});
const lot=z.object({id,date,symbol:z.string().min(1).max(25),asset:z.enum(["หุ้น","ETF","กองทุน","ทองคำ","Crypto spot","ตราสารหนี้","อื่นๆ"]),currency:z.enum(["THB","USD"]),quantity:pos,buy:pos,buyFx:pos,fee:money,price:pos.nullable(),priceFx:pos.nullable(),markDate:date.nullable(),close:pos.nullable(),closeFx:pos.nullable(),closeDate:date.nullable(),closeFee:money,note}).strict().superRefine((v,c)=>{if((v.price===null)!==(v.priceFx===null)||(v.price===null)!==(v.markDate===null))c.addIssue({code:"custom",message:"กรอกราคา FX และวันที่ประเมินให้ครบ"});if((v.close===null)!==(v.closeFx===null)||(v.close===null)!==(v.closeDate===null))c.addIssue({code:"custom",message:"กรอกข้อมูลปิดสถานะให้ครบ"});if(v.closeDate&&v.closeDate<v.date)c.addIssue({code:"custom",message:"วันขายก่อนวันซื้อ"});if(v.markDate&&v.markDate<v.date)c.addIssue({code:"custom",message:"วันประเมินก่อนวันซื้อ"});if(v.quantity*v.buy*v.buyFx>1e9 || (v.price!==null&&v.priceFx!==null&&v.quantity*v.price*v.priceFx>1e9) || (v.close!==null&&v.closeFx!==null&&v.quantity*v.close*v.closeFx>1e9))c.addIssue({code:"custom",message:"มูลค่า lot เกินขอบเขตที่รองรับ"});if(v.currency==="THB"&&(v.buyFx!==1||v.priceFx!==null&&v.priceFx!==1||v.closeFx!==null&&v.closeFx!==1))c.addIssue({code:"custom",message:"FX ของ THB ต้องเป็น 1"});});
const trade=z.object({id,date,symbol:z.string().min(1).max(25),mode:z.enum(["Day trade","Swing 1–3 วัน"]),side:z.enum(["Long","Short"]),currency:z.enum(["THB","USD"]),qty:pos,entry:pos,stop:pos,target:pos,exit:pos.nullable(),exitDate:date.nullable(),fee:money,fx:pos,note}).strict().superRefine((v,c)=>{if(v.side==="Long"?!(v.stop<v.entry&&v.target>v.entry):!(v.stop>v.entry&&v.target<v.entry))c.addIssue({code:"custom",message:"SL/TP ไม่สอดคล้องกับทิศทาง"});if((v.exit===null)!==(v.exitDate===null))c.addIssue({code:"custom",message:"กรอกราคาปิดและวันที่ให้ครบ"});if(v.exitDate&&v.exitDate<v.date)c.addIssue({code:"custom",message:"วันปิดก่อนวันเข้า"});if(Math.max(v.entry,v.stop,v.target,v.exit??0)*v.qty*v.fx>1e9)c.addIssue({code:"custom",message:"มูลค่า trade เกินขอบเขตที่รองรับ"});if(v.currency==="THB"&&v.fx!==1)c.addIssue({code:"custom",message:"FX ของ THB ต้องเป็น 1"});});
export const schema=z.object({version:z.literal(1),settings:z.object({cash:money.nullable(),cashDate:date.nullable(),cashApprox:z.boolean(),debt:money.nullable(),emergency:money,passiveGoal:money,legacyExpected:money,netSalaryExpected:money.nullable(),riskUsd:money.nullable()}).strict(),budgets:z.record(month,z.record(z.string(),money)),transactions:z.array(tx).max(2000),investments:z.array(lot).max(500),trades:z.array(trade).max(500)}).strict().superRefine((v,c)=>{if((v.settings.cash===null)!==(v.settings.cashDate===null))c.addIssue({code:"custom",message:"กรอกเงินสดและวันที่ให้ครบ"});for(const rows of [v.transactions,v.investments,v.trades])if(new Set(rows.map(x=>x.id)).size!==rows.length)c.addIssue({code:"custom",message:"พบ ID ซ้ำ"});for(const [m,b] of Object.entries(v.budgets))if(Object.keys(b).some(k=>!expenses.includes(k as never)))c.addIssue({code:"custom",message:"หมวดงบไม่ถูกต้อง "+m});});
export type Finance=z.infer<typeof schema>;
export type Tx=z.infer<typeof tx>;export type Lot=z.infer<typeof lot>;export type Trade=z.infer<typeof trade>;
export function empty():Finance{return {version:1,settings:{cash:null,cashDate:null,cashApprox:true,debt:null,emergency:0,passiveGoal:0,legacyExpected:0,netSalaryExpected:null,riskUsd:null},budgets:{},transactions:[],investments:[],trades:[]};}
export const cents=(n:number)=>Math.round(n*100);
export const moneyText=(n:number)=>new Intl.NumberFormat("th-TH",{style:"currency",currency:"THB",minimumFractionDigits:0,maximumFractionDigits:2}).format(n/100);
export function lotMetrics(l:Lot){
 const cost=cents(l.quantity*l.buy*l.buyFx)+l.fee;
 const value=l.close!==null&&l.closeFx!==null?cents(l.quantity*l.close*l.closeFx)-l.closeFee:l.price!==null&&l.priceFx!==null?cents(l.quantity*l.price*l.priceFx):null;
 return {cost,value,pnl:value===null?null:value-cost,closed:l.close!==null};
}
export function tradeMetrics(t:Trade){
 const risk=cents(Math.abs(t.entry-t.stop)*t.qty*t.fx)+t.fee;
 const reward=cents(Math.abs(t.target-t.entry)*t.qty*t.fx)-t.fee;
 const pnl=t.exit===null?null:cents((t.exit-t.entry)*(t.side==="Long"?1:-1)*t.qty*t.fx)-t.fee;
 return {risk,reward,pnl,rr:risk>0?reward/risk:null,r:pnl===null||risk===0?null:pnl/risk};
}
export function summarize(d:Finance,m:string){
 const tx=d.transactions.filter(t=>t.date.startsWith(m));
 const inc=tx.filter(t=>t.type==="income").reduce((a,t)=>a+t.cents,0);
 const exp=tx.filter(t=>t.type==="expense").reduce((a,t)=>a+t.cents,0);
 const passive=tx.filter(t=>t.type==="income"&&passiveSources.has(t.category)).reduce((a,t)=>a+t.cents,0);
 const legacy=tx.filter(t=>t.type==="income"&&t.category==="ดอกเบี้ยเดิม").reduce((a,t)=>a+t.cents,0);
 const budget=Object.values(d.budgets[m]??{}).reduce((a,n)=>a+n,0);
 const openLots=d.investments.filter(l=>l.close===null).map(lotMetrics);
 const invested=openLots.reduce((a,l)=>a+l.cost,0);
 const marked=openLots.reduce((a,l)=>a+(l.value??0),0);
 const known=openLots.filter(l=>l.value!==null).length;
 const realizedInvest=d.investments.filter(l=>l.closeDate?.startsWith(m)).reduce((a,l)=>a+(lotMetrics(l).pnl??0),0);
 const closed=d.trades.filter(t=>t.exitDate?.startsWith(m));
 const tp=closed.map(tradeMetrics);const pnl=tp.reduce((a,t)=>a+(t.pnl??0),0);
 const wins=tp.filter(t=>(t.pnl??0)>0).length;
 return {inc,exp,net:inc-exp,passive,legacy,budget,remain:budget-exp,invested,marked,known,openCount:openLots.length,realizedInvest,pnl,wins,closed:closed.length,openTrades:d.trades.filter(t=>t.exit===null).length,tx};
}
export function positionSize(risk:number,entry:number,stop:number,buffer:number=0){const unit=Math.abs(entry-stop)+buffer;return risk>0&&entry>0&&stop>0&&unit>0?risk/unit:null}
export function csvCell(x:unknown){let s=String(x??"");if(/^[=+\-@\t\r]/.test(s)&&typeof x==="string")s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
