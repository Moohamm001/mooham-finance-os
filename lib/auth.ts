// Single-owner authentication. Never expose credentials in code or client bundles.
const bytes=(value:string)=>new TextEncoder().encode(value);
export async function authenticate(authorization:string|null, password:string|undefined):Promise<boolean>{
 if(!password||password.length<24||!authorization?.startsWith("Basic "))return false;
 let supplied:string;try{supplied=atob(authorization.slice(6));}catch{return false;}
 if(!supplied.startsWith("owner:"))return false;
 const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",bytes(supplied.slice(6))),crypto.subtle.digest("SHA-256",bytes(password))]);
 const l=new Uint8Array(a),r=new Uint8Array(b);
 let diff=0;for(let i=0;i<l.length;i++)diff|=l[i]^r[i];
 return diff===0;
}
