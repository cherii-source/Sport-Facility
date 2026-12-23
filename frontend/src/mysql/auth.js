import {createMiddleware} from "@tanstack/react-start"
import {getRequest} from "@tanstack/react-start/server"
export const base44RequestMiddleware=createMiddleware({type:"request"}).server(({next})=>next())
export const authMiddleware=createMiddleware({type:"function"}).client(({next})=>{
 const token=typeof window==="undefined"?null:localStorage.getItem("sportweb_token")
 return next({headers:token?{Authorization:"Bearer "+token}:{}})
})
export const requireUser=createMiddleware({type:"function"}).server(async ({next})=>{
 const {session}=await import("./db.server")
 const {user,entities}=await session(getRequest().headers.get("authorization"))
 return next({context:{user,getBase44:()=>({asServiceRole:{entities}})}})
})
