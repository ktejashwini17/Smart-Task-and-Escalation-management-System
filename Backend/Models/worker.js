import mongoose from "mongoose";

const workermodel=new mongoose.Schema({
  name:String,
  age:Number,
  id:String,
  salary:Number,
  gender:String,
  image:String,
  email:String,
  mobno:String,
  Address:String,
  teamid:String,
  managerid:String,
  tasksdata:[
    {
      taskid: String,
      taskname: String,
      desc: String,
      deadline: String,
      managerid: String,
      teamid: String,
      alloted: String,
      progress: String,
      update: String
    }
  ]
});

const worker=mongoose.model("Worker",workermodel);

export default worker;

