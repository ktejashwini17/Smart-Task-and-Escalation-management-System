import mongoose from "mongoose";

const loginschema=new mongoose.Schema({
  id: String,
  password:String,
  role:String
})

const logins=mongoose.model("Login",loginschema);
export default logins;