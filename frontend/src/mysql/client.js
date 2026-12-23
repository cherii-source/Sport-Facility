const key="sportweb_token"
async function api(path,body,method=body?"POST":"GET"){
 const token=localStorage.getItem(key)
 const res=await fetch("/api/"+path,{method,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(body)})
 const json=await res.json()
 if(!res.ok)throw Object.assign(new Error(json.message),{status:res.status})
 return json.data
}
async function sign(path,body){
 const data=await api("auth/"+path,body)
 localStorage.setItem(key,data.token)
 return data
}
export const base44={auth:{
 hasToken:()=>typeof window!=="undefined"&&!!localStorage.getItem(key),
 login:(email,password)=>sign("login",{email,password}),
 register:body=>api("auth/register",body),
 verifyOtp:body=>api("auth/verify",body),
 setToken:token=>localStorage.setItem(key,token),
 resendOtp:email=>api("auth/resend",{email}),
 resetPasswordRequest:email=>api("auth/forgot",{email}),
 resetPassword:async body=>{const result=await api("auth/reset",body);localStorage.removeItem(key);return result},
 logout:()=>{localStorage.removeItem(key);location.assign("/login")},
 redirectToLogin:()=>location.assign("/login"),
 me:async()=>{const u=await api("me");return {...u,id:String(u.id),role:u.role,...await extra("profile")}},
 updateMe:body=>extra("profile",body)
},entities:{
 Facility:{list:()=>extra("facilities"),create:form=>admin({action:"create",form}),update:(id,form)=>admin({action:"update",id,form}),delete:id=>admin({action:"delete",id})},
 Booking:{filter:async({date}={})=>({items:date?await admin({action:"report",start:date.$gte||date,end:date.$lte||date}):await extra("history")})}
}}
async function admin(data){const {adminAction}=await import("./queries");return adminAction({data})}
async function extra(path,body){
 const {readLocal,saveProfile}=await import("./queries")
 return body?saveProfile({data:body}):readLocal({data:path})
}
