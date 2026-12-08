import Category from "../models/Category.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
import {KEYS} from "../cache/keys.js";
import {cacheOrchestrator} from "../cache/cacheOrchestrator.js";
import {TTL} from "../cache/ttl.js";
import {invalidateCategoryCache} from "../cache/cacheInvalidation.js";
import {deleteStoredImage} from "./imageController.js";
export const getAllCategories=asyncHandler(async(_req,res)=>{
 const data=await cacheOrchestrator({key:KEYS.categoryList,ttl:TTL.category,fetch:async()=>{
  const categories=await Category.find({}).lean();
  const productsPerCategory=await Product.aggregate([
   {$group:{_id:"$category",totalProducts:{$sum:1}}},
   {$lookup:{from:"categories",localField:"_id",foreignField:"_id",as:"category_info"}},
   {$unwind:"$category_info"},
   {$project:{_id:1,categoryName:"$category_info.name",totalProducts:1,image:"$category_info.image",description:"$category_info.description"}},
   {$sort:{categoryName:1}}
  ]);return{categories,productsPerCategory};
 }});res.json({success:true,data});
});
export const createCategory=asyncHandler(async(req,res)=>{
 const{name,description}=req.body;if(!name?.trim())return res.status(400).json({success:false,message:"Name is required"});
 if(await Category.findOne({name:name.trim()}))return res.status(409).json({success:false,message:"Category already exists"});
 const category=await Category.create({name:name.trim(),description:description?.trim()||"",image:req.file?"/uploads/images/"+req.file.filename:null});
 await invalidateCategoryCache(category._id);res.status(201).json({success:true,message:"Category created successfully",category});
});
export const editCategory=asyncHandler(async(req,res)=>{
 const{id}=req.params,old=await Category.findById(id);if(!old)return res.status(404).json({success:false,message:"Category not found"});
 const update={};if(req.body.name)update.name=req.body.name.trim();if(req.body.description!==undefined)update.description=req.body.description.trim();
 if(req.file)update.image="/uploads/images/"+req.file.filename;
 const category=await Category.findByIdAndUpdate(id,{$set:update},{new:true,runValidators:true});
 if(req.file&&old.image)await deleteStoredImage(old.image);await invalidateCategoryCache(category._id);res.json({success:true,category});
});
export const getSingleCategory=asyncHandler(async(req,res)=>{const category=await Category.findById(req.params.id);if(!category)return res.status(404).json({success:false,message:"Category not found"});res.json({success:true,category});});
export const getCategoriesWithCount=asyncHandler(async(_req,res)=>{
 const categories=await Product.aggregate([{$group:{_id:"$category",count:{$sum:1}}},{$lookup:{from:"categories",localField:"_id",foreignField:"_id",as:"categoryInfo"}},{$unwind:"$categoryInfo"},{$project:{_id:"$categoryInfo._id",name:"$categoryInfo.name",count:1}},{$sort:{name:1}}]);res.json({success:true,categories});
});
export const deleteCategory=asyncHandler(async(req,res)=>{
 const{id}=req.params,category=await Category.findById(id);if(!category)return res.status(404).json({success:false,message:"Category not found"});
 const count=await Product.countDocuments({category:id});if(count)return res.status(400).json({success:false,message:"Cannot delete category used in "+count+" products"});
 await Category.findByIdAndDelete(id);if(category.image)await deleteStoredImage(category.image);await invalidateCategoryCache(category._id);res.json({success:true,message:"Category deleted successfully"});
});
