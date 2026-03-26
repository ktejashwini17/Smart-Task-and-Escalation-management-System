import mongoose from "mongoose";
async function DBconnect() {
  await mongoose.connect("mongodb://127.0.0.1:27017/teamSTEMS")
  .then(()=>{console.log("MongoDB Connected Succesfully")})
  .catch((error)=>{console.log(`Error Occured :${error}`)});
}

export default DBconnect;