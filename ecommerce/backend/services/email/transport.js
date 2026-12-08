import nodemailer from "nodemailer";
const user=process.env.EMAIL_USER,pass=process.env.EMAIL_PASS;
let transporter;
if(!user||!pass){console.warn("Email credentials missing: using development JSON transport");transporter=nodemailer.createTransport({jsonTransport:true});}
else{transporter=nodemailer.createTransport({service:"gmail",auth:{user,pass}});transporter.verify(error=>{if(error)console.error("Email service unavailable:",error.message);else console.log("Email service ready");});}
export{transporter};
