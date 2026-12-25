import handler from "vinext/server/fetch-handler";
import { authenticate } from "../lib/auth";

export default {
 async fetch(request:Request,env:Cloudflare.Env,ctx:ExecutionContext){
  const url=new URL(request.url);
  if(url.protocol!=="https:"&&!["localhost","127.0.0.1","[::1]"].includes(url.hostname))return new Response("HTTPS required",{status:403});
  if(!env.FINANCE_OWNER_PASSWORD||env.FINANCE_OWNER_PASSWORD.length<24)return new Response("Owner authentication is not configured",{status:503});
  if(!await authenticate(request.headers.get("authorization"),env.FINANCE_OWNER_PASSWORD))
    return new Response("Authentication required",{status:401,headers:{"WWW-Authenticate":'Basic realm="Finance OS", charset="UTF-8"',"Cache-Control":"no-store"}});
  const result=await handler.fetch(request,env,ctx);
  const headers=new Headers(result.headers);
  headers.set("Cache-Control","private, no-store");
  headers.set("X-Content-Type-Options","nosniff");
  headers.set("X-Frame-Options","DENY");
  headers.set("Referrer-Policy","no-referrer");
  return new Response(result.body,{status:result.status,statusText:result.statusText,headers});
 }
};
