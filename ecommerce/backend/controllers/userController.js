import mongoose from "mongoose";
import {invalidateUserCache} from "../cache/cacheInvalidation.js";
import {cacheOrchestrator} from "../cache/cacheOrchestrator.js";
import {KEYS} from "../cache/keys.js";
import {TTL} from "../cache/ttl.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
const isAdmin=user=>user?.role?.toLowerCase()==="admin";
export const getAllUsers=asyncHandler(async(_req,res)=>{const data=await cacheOrchestrator({key:KEYS.userList,ttl:TTL.user,fetch:async()=>User.find().select("-password").lean()});res.json({success:true,data});});
export const createUser=asyncHandler(async(req,res)=>{
 const{name,email,password,role="user",phone,address}=req.body;
 if(!name?.trim()||!email?.trim())return res.status(400).json({success:false,message:"Name and email are required"});
 if(!password||password.length<8)return res.status(400).json({success:false,message:"Password must contain at least 8 characters"});
 const normalized=email.toLowerCase().trim();if(await User.findOne({email:normalized}))return res.status(409).json({success:false,message:"User already exists"});
 const user=await User.create({name:name.trim(),email:normalized,password,role,phone,address});await invalidateUserCache(user._id);
 const safe=user.toObject();delete safe.password;res.status(201).json({success:true,message:"User created successfully",user:safe});
});
export const updateUser=asyncHandler(async(req,res)=>{
 const id=req.params.id,adminRequest=isAdmin(req.user);
 if(!adminRequest&&req.user?._id?.toString()!==id)return res.status(403).json({success:false,message:"You can only update your own account"});
 if(req.body.role!==undefined&&!adminRequest)return res.status(403).json({success:false,message:"Only administrators can change account roles"});
 const user=await User.findById(id);if(!user)return res.status(404).json({success:false,message:"User not found"});
 const{name,email,phone,address,role}=req.body;if(name!==undefined)user.name=String(name).trim();if(email!==undefined)user.email=String(email).toLowerCase().trim();if(phone!==undefined)user.phone=phone;if(address!==undefined)user.address=address;if(role!==undefined)user.role=String(role).toLowerCase();
 await user.save();await invalidateUserCache(user._id);const safe=user.toObject();delete safe.password;res.json({success:true,message:"User updated",user:safe});
});
export const userRoleChange=asyncHandler(async(req,res)=>{
 const{role}=req.body,{id}=req.params;if(!isAdmin(req.user))return res.status(403).json({success:false,message:"Admin only"});
 if(!mongoose.isValidObjectId(id))return res.status(400).json({success:false,message:"Invalid user ID format"});
 if(req.user._id.toString()===id)return res.status(403).json({success:false,message:"Admin cannot change own role"});
 if(!["user","admin","customer","guest"].includes(String(role||"").toLowerCase()))return res.status(400).json({success:false,message:"Invalid role"});
 const user=await User.findByIdAndUpdate(id,{role:String(role).toLowerCase()},{new:true,runValidators:true}).select("-password");
 if(!user)return res.status(404).json({success:false,message:"User not found"});await invalidateUserCache(user._id);res.json({success:true,message:"Role updated",user});
});
export const deleteUser=asyncHandler(async(req,res)=>{
 const adminRequest=isAdmin(req.user),self=req.user?._id?.toString()===req.params.id;
 if(adminRequest&&self)return res.status(403).json({success:false,message:"Admin cannot delete own account"});
 if(!adminRequest&&!self)return res.status(403).json({success:false,message:"Forbidden"});
 const user=await User.findById(req.params.id);if(!user)return res.status(404).json({success:false,message:"User not found"});
 await user.deleteOne();await invalidateUserCache(user._id);res.json({success:true,message:"User deleted successfully"});
});
export const getUserById=asyncHandler(async(req,res)=>{
 const id=req.params.id;if(!isAdmin(req.user)&&req.user?._id?.toString()!==id)return res.status(403).json({success:false,message:"You can only view your own account"});
 const user=await User.findById(id).select("-password");if(!user)return res.status(404).json({success:false,message:"User not found"});res.json({success:true,user});
});
