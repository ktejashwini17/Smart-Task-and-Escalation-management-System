import mongoose from "mongoose";

const taskmodel =new mongoose.Schema({
  taskid:String,
  taskname:String,
  desc:String,
  deadline:{type:String,default :"2026-01-01"},
  priority:{type:String ,default:"medium"},
  managerid:String,
  teamid:{type:String , default:null},
  alloted: { type:String , default :"Unalloted"},
  progress: { type: String, default: "current" },
  update:{type:String , default:"Not started"},
  isescalated:{type:String ,default:"no"}
})

const task=mongoose.model("Task",taskmodel);
export default task;