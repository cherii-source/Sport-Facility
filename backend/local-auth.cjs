const crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path"),bcrypt=require("bcryptjs"),jwt=require("jsonwebtoken")
const mail=path.join(require("node:os").homedir(),"Sportweb-Mail")
fs.mkdirSync(mail,{recursive:true})
const hash=s=>crypto.createHash("sha256").update(s).digest("hex")
const secret=process.env.JWT_SECRET||crypto.randomBytes(48)
const valid=p=>typeof p==="string"&&p.length>=8&&Buffer.byteLength(p)<=72
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})}
module.exports=(app,db)=>{
 const query=async(sql,args=[])=>(await db.execute(sql,args))[0]
 const issue=u=>jwt.sign({id:u.id,v:u.session_version},secret,{expiresIn:"7d"})
 const route=(name,fn)=>app.post("/api/auth/"+name,async(req,res)=>{
  try{
   const b=req.body||{},email=String(b.email||"").trim().toLowerCase()
   if(name!=="reset"&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>100))fail("Invalid email.")
   res.json({success:true,data:await fn(email,b)||{}})
  }catch(e){if(!e.status)console.error(name,e.code);res.status(e.status||500).json({message:e.status?e.message:"Please try again later."})}
 })
 async function otp(email,password,resend){
  const [old]=await query("SELECT *,sent_at>NOW()-INTERVAL 30 SECOND recent FROM registration_codes WHERE email=?",[email])
  if(old?.recent)fail("Wait 30 seconds before requesting a new code.",429)
  if(resend&&!old)fail("Please register again.")
  if(!resend&&!valid(password))fail("Use at least 8 characters and at most 72 bytes.")
  if((await query("SELECT id FROM users WHERE email=?",[email])).length)fail("Email already registered.",409)
  const code=String(crypto.randomInt(100000,1000000))
  const ph=resend?old.password_hash:await bcrypt.hash(password,12)
  await query("INSERT INTO registration_codes VALUES(?,?,?,NOW()+INTERVAL 10 MINUTE,0,NOW()) ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash),code_hash=VALUES(code_hash),expires_at=VALUES(expires_at),attempts=0,sent_at=NOW()",[email,ph,await bcrypt.hash(code,10)])
  fs.writeFileSync(path.join(mail,"OTP.txt"),email+"\nOTP: "+code+"\nBerlaku 10 menit.\n")
 }
 route("register",(email,b)=>otp(email,b.password,false))
 route("resend",email=>otp(email,null,true))
 route("verify",async(email,{otpCode})=>{
  const [r]=await query("SELECT * FROM registration_codes WHERE email=? AND expires_at>NOW() AND attempts<5",[email])
  const bad=()=>fail("Invalid or expired code. Request a new code.")
  if(!r)bad()
  const a=await query("UPDATE registration_codes SET attempts=attempts+1 WHERE email=? AND code_hash=? AND attempts<5 AND expires_at>NOW()",[email,r.code_hash])
  if(!a.affectedRows||!await bcrypt.compare(String(otpCode),r.code_hash))bad()
  const c=await db.getConnection()
  try{
   await c.beginTransaction()
   const [deleted]=await c.execute("DELETE FROM registration_codes WHERE email=? AND code_hash=? AND expires_at>NOW()",[email,r.code_hash])
   if(!deleted.affectedRows)bad()
   const [created]=await c.execute("INSERT INTO users(full_name,email,password_hash) VALUES(?,?,?)",[email.split("@")[0],email,r.password_hash])
   await c.commit()
   return {access_token:issue({id:created.insertId,session_version:0})}
  }catch(e){await c.rollback();throw e}finally{c.release()}
 })
 route("login",async(email,{password})=>{
  const [u]=await query("SELECT id,email,full_name,binusian_id,role,session_version,password_hash FROM users WHERE email=?",[email])
  if(!u||typeof password!=="string"||!await bcrypt.compare(password,u.password_hash))fail("Incorrect email or password.",401)
  delete u.password_hash
  return {user:u,token:issue(u)}
 })
 route("forgot",async email=>{
  const [u]=await query("SELECT id FROM users WHERE email=?",[email])
  if(!u)return
  const [recent]=await query("SELECT user_id FROM password_resets WHERE user_id=? AND sent_at>NOW()-INTERVAL 30 SECOND",[u.id])
  if(recent)return
  const token=crypto.randomBytes(32).toString("hex")
  await query("INSERT INTO password_resets VALUES(?,?,NOW()+INTERVAL 15 MINUTE,NOW()) ON DUPLICATE KEY UPDATE token_hash=VALUES(token_hash),expires_at=VALUES(expires_at),sent_at=NOW()",[u.id,hash(token)])
  fs.writeFileSync(path.join(mail,"Reset.txt"),email+"\n"+(process.env.FRONTEND_URL || "http://localhost:5174")+"/reset-password?token="+token+"\nBerlaku 15 menit.\n")
 })
 route("reset",async(_,{resetToken,newPassword})=>{
  if(!valid(newPassword))fail("Use at least 8 characters and at most 72 bytes.")
  const c=await db.getConnection()
  try{
   await c.beginTransaction()
   const [[r]]=await c.execute("SELECT user_id FROM password_resets WHERE token_hash=? AND expires_at>NOW() FOR UPDATE",[hash(String(resetToken))])
   if(!r)fail("Invalid or expired reset link.")
   await c.execute("UPDATE users SET password_hash=?,session_version=session_version+1 WHERE id=?",[await bcrypt.hash(newPassword,12),r.user_id])
   await c.execute("DELETE FROM password_resets WHERE user_id=?",[r.user_id])
   await c.commit()
  }catch(e){await c.rollback();throw e}finally{c.release()}
 })
 return async function authenticate(req,res,next){
  try{
   const payload=jwt.verify((req.headers.authorization||"").replace(/^Bearer /,""),secret)
   const [user]=await query("SELECT id,role FROM users WHERE id=? AND session_version=?",[payload.id,payload.v])
   if(!user)throw Error()
   req.user=user;next()
  }catch{res.status(401).json({message:"Please log in again."})}
 }
}
