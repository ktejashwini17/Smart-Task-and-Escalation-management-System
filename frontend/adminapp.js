window.onload=async function(){
  taskoptions();
  const token = localStorage.getItem("jwt");
}
let Backendurl="http://10.107.51.66:3000"
const displaycard=document.getElementById("cards-container");
const taskscontainer=document.getElementById("tasks-container");
const deaddatediv=document.getElementById("deaddatediv");

function taskoptions() {
  displaycard.innerHTML = "";
  taskscontainer.innerHTML="";

  const tasks = [
    { id: "currenttasks", label: "Current Tasks" },
    { id: "completedtasks", label: "Completed Tasks" },
    { id: "overduetasks", label: "Overdue Tasks" },
  ];

  tasks.forEach(task => {
    const button = document.createElement("button");
    button.className = "card";    // Make each button look like a card
    button.id = task.id;
    button.textContent = task.label;
    button.addEventListener("click", () => {
      if (task.id === "currenttasks"){ 
        currtasksshow();
      }
      else if(task.id==="completedtasks"){
        comptasksshow();
      }
      else{
        overduetasksshow();
      }
    });
    displaycard.appendChild(button);  // <-- IMPORTANT
  });
  currtasksshow();
}
async function fetchmanagers(){
  const data= await fetch(`${Backendurl}/api/managersinfo`);
  const data1=await data.json();
  return data1;
}
async function fetchtasks(){
  const data= await fetch(`${Backendurl}/api/tasksinfo`);
  const data1=await data.json();
  return data1;
}
 async function showmanagers(){
  displaycard.innerHTML="";
  taskscontainer.innerHTML="";
 const managers=await fetchmanagers();
 managers.forEach(manager =>{
  const managerdiv=document.createElement('div');
  managerdiv.className="manager-card"
  managerdiv.id=`managerdivid-${manager.id}`
  managerdiv.innerHTML=`
  <h4>Name:${manager.name}</h4>
  <p>Id:${manager.id}</p>
  <p>Age:${manager.age}</p>
  <br>
  <button title="Remove Manager" id="manager-${manager.id}" >&#x1F5D1</button>
  `
  displaycard.appendChild(managerdiv);
  document.getElementById(`managerdivid-${manager.id}`).addEventListener("click",()=>{openmanager(manager.id)});
  document.getElementById(`manager-${manager.id}`).addEventListener("click",()=>{
      let k=confirm("Do You Want To Remove Manager?");
      if(k){
      removemanagerdata(manager.id);
    }
    else{
      return showmanagers();
    }
    }); 
})

 const addBtn = document.createElement("button");
  addBtn.id = "floating-add-btn";
  addBtn.innerHTML = "+";

  addBtn.onclick = () => {
    addnewmanager();
  };

  document.getElementById("main").appendChild(addBtn);
}

async function openmanager(manid) {
  // window.location.href=`managerui.html?id=${manid}`;
}

async function addnewmanager() {
  displaycard.innerHTML="";
  taskscontainer.innerHTML="";
  displaycard.innerHTML = `
    <h2>Add Manager</h2>

    <form id="managerForm">

      <label for="name">Name</label>
      <input type="text" id="name" placeholder="Enter manager name" required>

      <label for="age">Age</label>
      <input type="number" id="age" placeholder="Enter age" required>

      <label for="id">Manager ID</label>
      <input type="text" id="id" placeholder="Enter unique ID" required>

      <label for="salary">Salary</label>
      <input type="number" id="salary" placeholder="Enter salary" required>

      <label for="gender">Gender</label>
      <select id="gender">
        <option value="" disabled selected>Select gender</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
      </select>

      <label for="image">Image URL</label>
      <input type="text" id="image" placeholder="Enter image link" required>

      <label for="email">Email</label>
      <input type="email" id="email" placeholder="Enter email" required>

      <label for="mobno">Mobile Number</label>
      <input type="text" id="mobno" placeholder="Enter mobile number" required>

      <label for="address">Address</label>
      <textarea id="address" placeholder="Enter address" required></textarea>

      <lable for="password">Set Password</lable>
      <input type="password" id="enterpass" placeholder="Enter Password" required>

      <lable for="repassword">Reenter Password</lable>
      <input type="password" id="reenterpass" placeholder="Enter Password" required>

      <button type="submit" id="submitbtn">Submit</button>

    </form>
  `;

  // 🔥 ADD SUBMIT LISTENER HERE
  document.getElementById("managerForm").addEventListener("submit", async function (e) {
    e.preventDefault(); // stop reload
    const enterpass=document.getElementById("enterpass").value; 
    const reenterpass=document.getElementById("reenterpass").value; 
    if(enterpass!==reenterpass){
     alert("Passwords did not Match");
     return addnewmanager();
    }
    // Collect data
    const data = {
      name: document.getElementById("name").value,
      age: document.getElementById("age").value,
      id: document.getElementById("id").value,
      salary: document.getElementById("salary").value,
      gender: document.getElementById("gender").value,
      image: document.getElementById("image").value,
      email: document.getElementById("email").value,
      mobno: document.getElementById("mobno").value,
      address: document.getElementById("address").value,
      password:document.getElementById("reenterpass").value
    };
    // Send to backend
    const res = await fetch(`${Backendurl}/api/addmanager`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await res.text();
    if(result==="Duplicate Data Not Saved"){
      displaycard.innerHTML="";
      displaycard.innerHTML=`
      <h1>Duplicate data entered</h1>
      <button onclick="addnewmanager()" class="retry-btn">Re Enter</button>
      `
    }
    else{
      showmanagers();
    }
    // 🔥 AFTER SAVE SUCCESS → CALL savemanagers()
  });
}
async function removemanagerdata(id) {
  const res=await fetch(`${Backendurl}/api/deletemanager`,{
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({id})
    })
  const result=await res.text();
  if(result=="Manager Not Found"){
    alert("Manager not found");
  }
  else{
    showmanagers();
  }
}


async function addtask(){
  displaycard.innerHTML="";
  taskscontainer.innerHTML="";
  displaycard.innerHTML=`
  <form id="taskForm">
    <label for="taskid">Task ID:</label>
    <input type="text" id="taskid" placeholder="Enter Task Id" name="taskid" required><br><br>

    <label for="taskname">Task Name:</label>
    <input type="text" id="taskname" placeholder="Enter Task Name" name="taskname" required><br><br>

    <label for="desc">Description:</label>
    <textarea id="desc" placeholder="Enter Task Description" name="desc" required></textarea><br><br>

    <label for="deadline">DeadLine</label>
    <input type="date" placeholder="Specify DeadLine" name="deadline" id="deadline" required><br><br>
    <label for="priority">Priority</label>
    <select id="priority" name="priority" required>
    <option value="High">High</option>
    <option value="Medium">Medium</option>
    <option value="Low">Low</option>
    </select>
    <br><br>
    <label for="managerid">Manager ID:</label>
    <input type="text" id="managerid" placeholder="Enter manager Id" name="managerid" required><br><br>

    <button type="submit" id="submitBtn">Submit</button>
  </form>
  `
   document.getElementById("taskForm").addEventListener("submit", async function (e) {
    e.preventDefault(); // stop reload
  const tempid=document.getElementById("taskid").value;
  const data={
    taskid:document.getElementById("taskid").value,
    taskname:document.getElementById("taskname").value,
    desc:document.getElementById("desc").value,
    priority:document.getElementById("priority").value,
    deadline:document.getElementById("deadline").value,
    managerid:document.getElementById("managerid").value,
  }
  const res = await fetch(`${Backendurl}/api/addtask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  const result = await res.text();
  if(result==="New Task is Already Existing"){
    displaycard.innerHTML="";
    displaycard.innerHTML=`
    <h1>Task id already existing try another</h1>
      <button onclick="addtask()" class="retry-btn">Try Again</button>
    `
  }
  else if(result==="Manager with given Id Not Found."){
    displaycard.innerHTML="";
    displaycard.innerHTML=`
    <h1>Manager with given Id Not Found.Try Again</h1>
      <button onclick="addtask()" class="retry-btn">Try Again</button>
    `
  }
  else{
    alert("New Task Added");
    taskoptions();
  }
});
}


// const curr_tasks=document.getElementById("currenttasks");

// curr_tasks.addEventListener("click",()=>{currtasksshow()});

async function tasksfetch() {
  const data=await fetch(`${Backendurl}/api/tasksinfo`);
  const newdata= await data.json();
  return newdata;
}


async function currtasksshow(){
taskscontainer.innerHTML = "";
const data = await tasksfetch();
const fdata=data.filter(d=>d.progress==="current");
fdata.forEach(task => {
  const taskdiv = document.createElement('div');

  taskdiv.id = `task-${task.taskid}`;
  taskdiv.className = "task-card";

  taskdiv.innerHTML = `
  <div class="task-info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID:</b> ${task.taskid}</span>
    <span><b>Desc:</b> ${task.desc}</span>
    <span><b>ManagerId:</b> ${task.managerid}</span>
    <button title="Remove" id="delete-${task.taskid}">&#x1F5D1;</button>
    </div>
  `
  ;

  taskscontainer.appendChild(taskdiv);

  // Attach event only to the button now
  
  document.getElementById(`delete-${task.taskid}`)
    .addEventListener("click", () => {
      deletetask(task.taskid);
    });
});
}
async function deletetask(taskid) {
  const id=taskid;
  const res=await fetch(`${Backendurl}/api/deletetask`,{
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({id})
    }) 
  const result=await res.text();
  if(result=="Task Not Found"){
    alert("Task Not Found");
  }
  if(result=="Task deleted from the Database"){
   currtasksshow();
  }
}


async function comptasksshow(){
taskscontainer.innerHTML = "";
const data = await tasksfetch();
const fdata=data.filter(d=>d.progress==="completed");
fdata.forEach(task => {
  const taskdiv = document.createElement('div');

  // Assign unique id like task-12345
  taskdiv.id = `task-${task.taskid}`;

  // Optional: add a class for styling
  taskdiv.className = "task-card";

  // Add content inside card
  taskdiv.innerHTML = `
  <div id="task-info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID: </b>${task.taskid}</span>
    <span><b>Desc: </b>${task.desc}</span>
    <span>ManagerId: ${task.managerid}</span>
    <button title="Remove" id="delete-${task.taskid}">&#x1F5D1;</button>
  </div>
  `;
  // Append to display area
 taskscontainer.appendChild(taskdiv);
//  document.getElementById(`task-${task.taskid}`).addEventListener("click",()=>{ opentask(task.taskid,task.taskname)});
  document.getElementById(`delete-${task.taskid}`)
    .addEventListener("click", () => {
      deletetask(task.taskid);
    });
});
}


async function overduetasksshow(){
taskscontainer.innerHTML = "";
const data = await tasksfetch();
const fdata=data.filter(d=>d.progress==="over due");
fdata.forEach(task => {
  const taskdiv = document.createElement('div');

  // Assign unique id like task-12345
  taskdiv.id = `task-${task.taskid}`;

  // Optional: add a class for styling
  taskdiv.className = "task-card";

  // Add content inside card
  taskdiv.innerHTML = `
     <div id="task-info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID: </b>${task.taskid}</span>
    <span><b>Desc: </b>${task.desc}</span>
    <span>ManagerId: ${task.managerid}</span>
    <button title="Remove" id="delete-${task.taskid}">&#x1F5D1;</button>
  </div>
  `;

  // Append to display area
  taskscontainer.appendChild(taskdiv);
  document.getElementById(`task-${task.taskid}`).addEventListener("click",()=>{ opentask(task.taskid,task.taskname)});
   document.getElementById(`delete-${task.taskid}`)
    .addEventListener("click", () => {
      deletetask(task.taskid);
    });
});
}

function opentask(tid,tname){
  window.location.href=`admintasksdisplay.html?id=${tid} & name=${tname}`
}

function logout(){
  localStorage.removeItem("jwt"); // delete JWT token
    window.location.href = "loginpage.html";
}

function calender(){
  displaycard.innerHTML=""
  taskscontainer.innerHTML=""
  displaycard.innerHTML=`
  
  `
}

async function showCalendar(){
  displaycard.innerHTML="";
  taskscontainer.innerHTML="";
  displaycard.innerHTML=`
  <div class="caldis">
  <div class="calcont">
  <lable class="calcont-label"for="calendar">Specify Dealine Date:</lable>
  <input type="date" name="calendar" id="calendar" required>
  </div>
  `
  const calin=document.getElementById("calendar");
  calin.addEventListener("input",()=>{
    const calval=document.getElementById("calendar").value;
    showdatedeadlines(calval);
  });
}
async function showdatedeadlines(datein) {
  taskscontainer.innerHTML = "";
  deaddatediv.innerHTML = "";

  const filterContainer = document.createElement("div");
  filterContainer.className = "deadfil";
  filterContainer.innerHTML = `
    <div class="left-side">
      <div class="filter-box">
        <h3 id="on-btn">On</h3>
      </div>
    </div>
    <div class="right-side">
      <div class="filter-box">
        <h3 id="before-btn">Before</h3>
      </div>
    </div>
  `;

  taskscontainer.appendChild(filterContainer);

  // Make sure the elements exist before adding listeners
  setTimeout(() => {
    document.getElementById("on-btn").addEventListener("click", () => ondatefilter(datein));
    document.getElementById("before-btn").addEventListener("click", () => beforedatefilter(datein));
  }, 0);

  ondatefilter(datein);
}


async function ondatefilter(datein) {
  deaddatediv.innerHTML = "";
  const data = await fetchtasks();
  data.forEach(task => {
    if (task.deadline === datein) {
      const taskdiv = document.createElement("div");
      taskdiv.className = "task-card";
      taskdiv.innerHTML = `
        <div id="info">
          <span><b>Task Name:</b> ${task.taskname}</span>
          <span><b>ID:</b> ${task.taskid}</span>
          <span><b>Desc:</b> ${task.desc}</span>
          <span><b>DeadLine:</b> ${task.deadline}</span>
          <span><b>TeamId:</b> ${task.teamid}</span>
        </div>
      `;
      deaddatediv.appendChild(taskdiv);
    }
  });
}

async function beforedatefilter(datein) {
  deaddatediv.innerHTML = "";
  const data = await fetchtasks();

  const targetDate = new Date(datein);

  data.forEach(task => {
    if (new Date(task.deadline) <= targetDate) {
      const taskdiv = document.createElement("div");
      taskdiv.className = "task-card";
      taskdiv.innerHTML = `
        <div id="info">
          <span><b>Task Name:</b> ${task.taskname}</span>
          <span><b>ID:</b> ${task.taskid}</span>
          <span><b>Desc:</b> ${task.desc}</span>
          <span><b>DeadLine:</b> ${task.deadline}</span>
          <span><b>TeamId:</b> ${task.teamid}</span>
        </div>
      `;
      deaddatediv.appendChild(taskdiv);
    }
  });
}