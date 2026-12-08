import crypto from "crypto";
import OTP from "../models/OTP.js";
const digest=(phone,code)=>crypto.createHash("sha256").update(phone+":"+code).digest("hex");
const validPhone=phone=>typeof phone==="string"&&/^\+?[0-9()\s-]{7,20}$/.test(phone.trim());
export const sendOTP=async(req,res)=>{
 try{
  const phone=String(req.body.phone||"").trim();
  if(!validPhone(phone))return res.status(400).json({success:false,message:"A valid phone number is required"});
  if(process.env.NODE_ENV==="production")return res.status(503).json({success:false,message:"Configure an SMS provider before phone verification is enabled in production"});
  const otp=String(crypto.randomInt(100000,1000000));
  await OTP.findOneAndUpdate({phone},{phone,codeHash:digest(phone,otp),expiresAt:new Date(Date.now()+120000),createdAt:new Date()},{upsert:true,new:true,runValidators:true});
  res.json({success:true,message:"Development OTP generated",otp,expiresInSeconds:120});
 }catch(error){console.error(error);res.status(500).json({success:false,message:"Unable to generate OTP"});}
};
export const verifyOTP=async(req,res)=>{
 try{
  const phone=String(req.body.phone||"").trim(),otp=String(req.body.otp||"").trim();
  if(!validPhone(phone)||!/^\d{6}$/.test(otp))return res.status(400).json({success:false,message:"Valid phone and six-digit OTP are required"});
  const item=await OTP.findOne({phone});
  if(!item||item.expiresAt<=new Date())return res.status(400).json({success:false,message:"OTP expired or not found"});
  const a=Buffer.from(digest(phone,otp),"hex"),b=Buffer.from(item.codeHash,"hex");
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(400).json({success:false,message:"Invalid OTP"});
  await OTP.deleteOne({_id:item._id});res.json({success:true,message:"OTP verified"});
 }catch(error){console.error(error);res.status(500).json({success:false,message:"Unable to verify OTP"});}
};
