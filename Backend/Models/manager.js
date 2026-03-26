import mongoose from "mongoose";

const managermodel=new mongoose.Schema({
  name:String,
  age:Number,
  id:String,
  salary:Number,
  gender:String,
  image:String,
  email:String,
  mobno:String,
  Address:String,
  tasksdata:[

  ]
});

const manager=mongoose.model("Manager",managermodel);

export default manager;

