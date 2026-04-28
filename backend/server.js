require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./db");
const User = require("./models/User");
const Task = require("./models/Task");

const app = express();
app.use(cors());
app.use(express.json());

db.sync();

const SECRET = process.env.JWT_SECRET;

// register
app.post("/register", async (req,res)=>{
  const hash = await bcrypt.hash(req.body.password,10);
  await User.create({user:req.body.user,password:hash});
  res.json({ok:true});
});

// login
app.post("/login", async (req,res)=>{
  const user = await User.findOne({where:{user:req.body.user}});
  if(!user) return res.status(400).json({msg:"no user"});

  const ok = await bcrypt.compare(req.body.password,user.password);
  if(!ok) return res.status(401).json({msg:"wrong password"});

  const token = jwt.sign({user:user.user},SECRET,{expiresIn:"2h"});
  res.json({token});
});

// auth
function auth(req,res,next){
  const token = req.headers.authorization;
  if(!token) return res.status(401).json({msg:"no token"});

  try{
    req.user = jwt.verify(token.split(" ")[1],SECRET);
    next();
  }catch{
    res.status(403).json({msg:"invalid"});
  }
}

// tasks
app.get("/tasks",auth,async(req,res)=>{
  res.json(await Task.findAll());
});

app.post("/tasks",auth,async(req,res)=>{
  res.json(await Task.create(req.body));
});

app.listen(3000,()=>console.log("running"));