import mongoose from "mongoose";
const schema=new mongoose.Schema({phone:{type:String,required:true,unique:true,trim:true},codeHash:{type:String,required:true},expiresAt:{type:Date,required:true},createdAt:{type:Date,default:Date.now}});
schema.index({expiresAt:1},{expireAfterSeconds:0});
export default mongoose.model("OTP",schema);
