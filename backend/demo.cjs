const crypto = require("node:crypto")
const mysql = require("mysql2/promise")
const bcrypt = require("bcryptjs")
require("dotenv").config({quiet:true})
async function seed() {
 const env=process.env
 if(env.DB_NAME!=="sportweb_demo" || !["localhost","127.0.0.1"].includes(env.DB_HOST))
   throw Error("Gunakan database lokal sportweb_demo khusus demo.")
 const db=await mysql.createConnection({host:env.DB_HOST,port:Number(env.DB_PORT)||3306,user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME})
 try {
  const admin=crypto.randomBytes(12).toString("hex")
  const student=crypto.randomBytes(12).toString("hex")
  await db.beginTransaction()
  const [r]=await db.execute("UPDATE users SET password_hash=? WHERE id=1 AND email='mahasiswa@example.invalid' AND password_hash='DISABLED' AND role='user'",[await bcrypt.hash(student,12)])
  if(r.affectedRows!==1)throw Error("Akun sudah diaktifkan atau SQL belum diimpor. Akun lama tidak diubah.")
  await db.execute("INSERT INTO users(full_name,email,password_hash,role) VALUES('Admin Demo','admin@example.invalid',?,'admin')",[await bcrypt.hash(admin,12)])
  await db.commit()
  console.log("Simpan secara pribadi. Kata sandi hanya muncul sekali.\nmahasiswa@example.invalid  "+student+"\nadmin@example.invalid  "+admin)
 } catch(e){await db.rollback();throw e} finally{await db.end()}
}
seed().catch(e=>{console.error(e.code||e.message);process.exitCode=1})
