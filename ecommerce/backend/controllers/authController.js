import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import {sendEmail} from "../services/email/emailService.js";
import {welcomeTemplate} from "../templates/emailTemplate.js";
const generateToken=(id)=>{if(!process.env.JWT_SECRET)throw new Error("JWT_SECRET must be configured");return jwt.sign({id},process.env.JWT_SECRET,{expiresIn:"1h"});};
export const register=asyncHandler(async(req,res)=>{
 const{name,email,password}=req.body;
 if(!name?.trim())return res.status(400).json({success:false,message:"Name is required"});
 if(!email?.trim())return res.status(400).json({success:false,message:"Email is required"});
 if(!password||password.length<8)return res.status(400).json({success:false,message:"Password must contain at least 8 characters"});
 const normalized=email.toLowerCase().trim();
 if(await User.findOne({email:normalized}))return res.status(409).json({success:false,message:"Email already registered"});
 const user=await User.create({name:name.trim(),email:normalized,password,role:"user"});
 try{await sendEmail({to:normalized,subject:"Welcome",html:welcomeTemplate(name.trim())});}catch(error){console.warn("Welcome email could not be sent:",error.message);}
 res.status(201).json({success:true,_id:user._id,name:user.name,email:user.email,role:user.role,token:generateToken(user._id)});
});
export const login=asyncHandler(async(req,res)=>{
 const{email,password}=req.body;if(!email?.trim()||!password)return res.status(400).json({success:false,message:"Please provide email and password"});
 const user=await User.findOne({email:email.toLowerCase().trim()}).select("+password");
 if(!user||!(await user.matchPassword(password)))return res.status(401).json({success:false,message:"Invalid email or password"});
 const token=generateToken(user._id),userData=user.toObject();delete userData.password;
 res.json({success:true,_id:user._id,name:user.name,email:user.email,role:user.role,token,user:userData});
});
export const getProfile=asyncHandler(async(req,res)=>{const{_id,name,email,role,phone,address}=req.user;res.json({success:true,user:{_id,name,email,role,phone,address}});});
export const getCurrentUser=asyncHandler(async(req,res)=>{if(!req.user)return res.status(401).json({success:false,message:"Not authenticated"});const{_id,name,email,role,phone,address}=req.user;res.json({success:true,user:{_id,name,email,role,phone,address}});});
