const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'server_data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if(!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');

app.use(express.json());
app.use(cookieParser());
app.use(cors({origin: true, credentials: true}));
app.use(session({
  genid: ()=>uuidv4(),
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000*60*60*24 }
}));

function readUsers(){try{return JSON.parse(fs.readFileSync(USERS_FILE,'utf8')||'[]')}catch(e){return []}}
function writeUsers(u){fs.writeFileSync(USERS_FILE,JSON.stringify(u,null,2))}

// seed demo accounts if none
function seedDemo(){
  const users = readUsers();
  if(users.length===0){
    const studentPw = bcrypt.hashSync('User26S',10);
    const teacherPw = bcrypt.hashSync('User26T',10);
    users.push({id:uuidv4(),name:'Demo Student',email:'student@school.edu',password:studentPw,role:'student',studentId:'S000',department:'General'});
    users.push({id:uuidv4(),name:'Demo Teacher',email:'teacher@school.edu',password:teacherPw,role:'teacher',employeeId:'T000',department:'Mathematics'});
    writeUsers(users);
    console.log('Seeded demo users');
  }
}

seedDemo();

app.post('/api/signup',(req,res)=>{
  const {name,email,password,role,studentId,employeeId,department} = req.body;
  if(!name||!email||!password||!role) return res.status(400).json({error:'Missing required fields'});
  const users = readUsers();
  if(users.find(u=>u.email===email.toLowerCase())) return res.status(409).json({error:'Account exists'});
  if(role==='student' && !studentId) return res.status(400).json({error:'Student ID required'});
  if(role==='teacher' && !employeeId) return res.status(400).json({error:'Employee ID required'});
  const hashed = bcrypt.hashSync(password,10);
  const user = {id:uuidv4(),name,email:email.toLowerCase(),password:hashed,role,studentId,employeeId,department};
  users.push(user); writeUsers(users);
  req.session.user = {id:user.id,name:user.name,email:user.email,role:user.role};
  res.json({user:req.session.user});
});

app.post('/api/login',(req,res)=>{
  const {email,password} = req.body;
  const users = readUsers();
  const user = users.find(u=>u.email===String(email).toLowerCase());
  if(!user) return res.status(401).json({error:'Wrong email or password.'});
  if(!bcrypt.compareSync(password,user.password)) return res.status(401).json({error:'Wrong email or password.'});
  req.session.user = {id:user.id,name:user.name,email:user.email,role:user.role};
  res.json({user:req.session.user});
});

app.post('/api/logout',(req,res)=>{req.session.destroy(()=>res.json({ok:true}))});

app.get('/api/session',(req,res)=>{res.json({user:req.session.user||null})});

// serve materials securely
app.get('/materials/:file', (req,res)=>{
  const name = req.params.file;
  const filePath = path.join(__dirname,'assets','materials',name);
  if(fs.existsSync(filePath)) return res.sendFile(filePath);
  return res.status(404).send('Not found');
});

// Serve static client files from project root
app.use(express.static(path.join(__dirname)));

app.listen(PORT, ()=>console.log(`Server running at http://localhost:${PORT}`));
