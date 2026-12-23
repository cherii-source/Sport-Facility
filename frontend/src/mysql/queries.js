import {createServerFn} from "@tanstack/react-start"
import {z} from "zod"
import {requireUser} from "@/lib/auth-middleware"
export const readLocal=createServerFn({method:"GET"}).middleware([requireUser]).validator(z.enum(["profile","facilities","history"])).handler(({data,context})=>{
 const e=context.getBase44().asServiceRole.entities
 if(data==="profile")return e.profile()
 if(data==="facilities")return e.Facility.list()
 return e.history()
})
export const saveProfile=createServerFn({method:"POST"}).middleware([requireUser]).validator(z.object({binusian_id:z.string().max(50),member_type:z.string().max(30),study_program:z.string().max(100),phone:z.string().max(40)})).handler(({data,context})=>context.getBase44().asServiceRole.entities.profile(data))
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const clock=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const id=z.string().regex(/^[1-9]\d*$/)
const form=z.object({
 name:z.string().trim().min(1).max(100),sport_type:z.string().trim().min(1).max(50),
 location:z.string().max(150),capacity:z.number().int().positive().max(100000),
 open_time:clock,close_time:clock,slot_minutes:z.union([z.literal(30),z.literal(60),z.literal(90),z.literal(120)]),
 status:z.enum(["available","maintenance","closed"]),description:z.string().max(500),notes:z.string().max(2000),
 image_url:z.string().max(2048).refine(v=>!v||/^https?:\/\//i.test(v))
}).refine(f=>f.open_time<f.close_time,"Opening time must be before closing time.")
export const adminAction=createServerFn({method:"POST"}).middleware([requireUser]).validator(z.discriminatedUnion("action",[
 z.object({action:z.literal("report"),start:day,end:day}),
 z.object({action:z.literal("create"),form}),
 z.object({action:z.literal("update"),id,form}),
 z.object({action:z.literal("delete"),id})
])).handler(({data,context})=>{
 if(context.user.role!=="admin") throw Error("Administrators only.")
 return context.getBase44().asServiceRole.entities.admin(data)
})
