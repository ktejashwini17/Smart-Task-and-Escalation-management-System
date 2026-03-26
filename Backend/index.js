import express from "express"
import { createClient } from "redis";
import cors from "cors"
import DBconnect from "./db.js"
import Worker from "./Models/worker.js";
import Manager from "./Models/manager.js";
import Task from "./Models/task.js";
import jwt from "jsonwebtoken";
import { readFileSync } from "fs";
import Login from"./Models/logindata.js"
import multer from "multer";

const app=express();
app.use(express.json());
app.use(cors());
app.use(express.static("frontend"));
app.use("/images", express.static("images"));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "images/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });

app.use("/images", express.static("images"));

DBconnect();

const privateKey = readFileSync("./private.key", "utf8");
const redisclient=createClient({url:"redis://localhost:6379"});

async function redisconnection() {
  await redisclient.connect();
  console.log("Redis Connected Successfully");
}

async function fetchlogindata() {
  const data=await Login.find({});
  return data;
}

//login post
app.post("/api/login",async(req,res)=>{
  const un=req.body.un;
  const pass=req.body.pas;
  const logindata=await fetchlogindata();
  const person = logindata.find(user => user.id === un);
  if(!person){
    return res.send("Invalid Login!");
  }
  if(person.password!==pass){
    return res.send("Invalid Login!");
  }
  const token = jwt.sign(
    { id: person.id, role: person.role },  // payload (DON’T include password)
    privateKey,
    {
      algorithm: "RS256",
      expiresIn: "1h"
    }
  )
  res.json({message:"login successful",token:token});
})

//workers api
app.get('/api/workersinfo',async (req,res)=>{
  const workers=await Worker.find({});
  res.json(workers);
})

app.post("/api/addworker", upload.single("image"), async (req, res) => {
  try {
    // 1️⃣ Check for duplicate worker ID
    const found = await Worker.findOne({ id: req.body.id });
    if (found) {
      return res.send("Duplicate Data Not Saved");
    }
    const imageUrl = "/images/" + req.file.filename;
    const worker = new Worker({
      name: req.body.name,
      age: req.body.age,
      id: req.body.id,
      salary: req.body.salary,
      gender: req.body.gender,
      image: imageUrl,             
      email: req.body.email,
      mobno: req.body.mobno,
      Address: req.body.Address,
      teamid: req.body.teamid,
      managerid: req.body.managerid,
    });

    await worker.save();

    const workerlogindata = new Login({
      id: req.body.id,
      password: req.body.password,
      role: "worker"
    });

    await workerlogindata.save();

    res.send("Data Saved Successfully");

  } catch (error) {
    console.log("Error saving worker:", error);
    res.send("Data Unsaved due to Error!");
  }
});


app.patch("/api/updateworker/:id", async (req, res) => {
  const updatedWorker = await Worker.findOneAndUpdate(
    { id: Number(req.params.id) },
    { $set: req.body },
    { new: true }
  );
  res.json(updatedWorker);
});

app.post("/api/deletedata",async(req,res)=>{
  await Worker.deleteMany({});
  res.send("Data Sent Successfully");
})


app.post("/api/deleteworker", async (req, res) => {
  const { id } = req.body;

  const found = await Worker.findOne({ id });
  const loginfind=await Login.findOne({id});
  if (!found) {
    return res.send("Worker Not Found");
  }
  if(!loginfind){
    return res.send("Worker Not Found");
  }
  await Worker.deleteOne({ id });
  await Login.deleteOne({id});
  return res.send("Deleted Employee Successfully");
});





// Managers Api 







app.get("/api/managersinfo", async (req, res) => {
  try {
    const managers = await Manager.find({});
    res.json(managers);
  } catch (err) {
    console.error(err);
    res.status(500).send("Redis error");
  }
});


app.post("/api/addmanager",async (req,res)=>{
  try{
    const manager = new Manager({
        name: req.body.name,
        age: req.body.age,
        id: req.body.id,
        salary: req.body.salary,
        gender: req.body.gender,
        image: req.body.image,
        email: req.body.email,
        mobno: req.body.mobno,
        Address: req.body.Address,


        // tasksdata is a list of JSON objects
        tasksdata: req.body.tasksdata
      });
      const tempid=req.body.id;
      const found=await Manager.findOne({id:tempid});
      if(found){
        return  res.send("Duplicate Data Not Saved");
      }
      const loginpassword=req.body.password;
      const managerlogindata=new Login({
        id:req.body.id,
        password:loginpassword,
        role:"manager"
      });
      await managerlogindata.save();
    await manager.save();
    console.log("Data Saved Successfully");
    res.send("Data Saved Successfully");
  }
  catch(error){
    console.log(`Data Unsaved Due to ${error}`);
  }
  await redisclient.del("allmanagers");
});


app.post("/api/deletemanager",async (req,res)=>{
    const { id } = req.body;

  const found = await Manager.findOne({ id });
  const loginfind=await Login.findOne({id});
  if (!found) {
    return res.send("Manager Not Found");
  }
  if(!loginfind){
    return res.send("Manager Not Found");
  }
  await Manager.deleteOne({ id });
  await Login.deleteOne({id});
  return res.send("Deleted Manager Successfully");
})

// Task APi

app.post("/api/checkcomp",async (req,res)=>{
  const {eid,id,update}=req.body;
  const workerupdate = await Worker.findOneAndUpdate(
  {
    id: eid,
    "tasksdata.taskid": id
  },
  {
    $set: {
      "tasksdata.$.update": update
    }
  },
  { new: true }  
);
   const workersWithTask = await Worker.find({
      "tasksdata.taskid": id
    });
    const workersCompleted = await Worker.find({
      tasksdata: {
        $elemMatch: {
          taskid: id,
          update: "completed"
        }
      }
    });
    if(workersWithTask.length===workersCompleted.length){
      await Task.findOneAndUpdate({
    taskid: id,
  },
  {
    $set: {
      "progress": "completed"
    }
  },
  { new: true }  )
    }
})

app.delete("/api/deletetask", async (req, res) => {
  try {
    const  taskid  = req.body.id;
    const deletedTask = await Task.findOneAndDelete({ taskid });

    if (!deletedTask) {
      return res.send("Task Not Found");
    }
    await Worker.updateMany(
      {},
      { $pull: { tasksdata: { taskid: taskid } } }
    );

    res.send("Task deleted from the Database");

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/addtask",async (req,res)=>{
 try{
    const newtask = new Task({
      taskid:req.body.taskid,
      taskname:req.body.taskname,
      desc:req.body.desc,
      deadline:req.body.deadline,
      priority:req.body.priority,
      managerid:req.body.managerid,
      teamid:req.body.teamid
    });
    console.log(req.body.priority); 
    const tempid=req.body.taskid;
    const found=await Task.findOne({taskid:tempid});
    if(found){
      return res.send("New Task is Already Existing");
    }
    const notfound=await Manager.findOne({id:req.body.managerid});
    if(!notfound){
      return res.send("Manager with given Id Not Found.")
    }
    await newtask.save();
    console.log("New Task saved");
    res.send("New Task saved Successfully");
  }
  catch(err){
    console.log(`New Task not saved due to error${err}`);
  }
})

app.post("/api/assaigntoemployee", async (req, res) => {
  const { taskid, teamid } = req.body;
  const task = await Task.findOne({ taskid: taskid });  
  const data={
  taskid:taskid,
  taskname:task.taskname,
  desc:task.desc,
  deadline:task.deadline,
  managerid:task.managerid,
  teamid:task.teamid,
  alloted:task.alloted,
  progress:task.progress,
  update:"Not Started"
  }
  const result = await Worker.updateMany(
    { teamid },
    { $push: { tasksdata:  data  } }
  );

  res.json({ 
    message: "Task assigned to all team members",
    updated: result.modifiedCount
  });
});


app.post("/api/assaigntask",async (req,res)=>{
  const {id,teamid,alloted}=req.body;
  const found=await Task.findOne({taskid:id});
  if(found){
    found.teamid=teamid;
    found.alloted=alloted;
    await found.save();
    return res.send("Task Alloted");
  }
  else{
    return res.send("Task not Found");
  }
})

app.get("/api/tasksinfo",async (req,res)=>{
  const data=await Task.find({});
  res.json(data);
})

redisconnection();

app.listen(3000,()=>{console.log("webserver Started at http://localhost:3000/")});