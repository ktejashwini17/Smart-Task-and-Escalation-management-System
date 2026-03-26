const displaycard=document.getElementById("displaycard");
const taskscontainer=document.getElementById("tasks-container");
const deaddatediv=document.getElementById("deaddatediv");
let id;
let type;
window.onload = async function () {
  const token = localStorage.getItem("jwt");
  if (!token) {
    return window.location.replace("loginpage.html");
  }
  const decoded = jwt_decode(token);
  id = decoded.id;
  console.log("Decoded ID:", id);
  type = "manlogin"
  taskoptions();
  const wb = document.getElementById("welcomebar");
  const workername=await fetchemployeename();
  wb.innerText=`Welcome ${workername}`
};
let Backendurl="http://10.107.51.66:3000"
async function fetchemployeename() {
  const data = await fetch(`${Backendurl}/api/workersinfo`);
  const fdata = await data.json();
  const worker = fdata.find(m => m.id === id);
  return worker ? worker.name : "";
}
function taskoptions() {
  displaycard.innerHTML = "";
  taskscontainer.innerHTML="";
  deaddatediv.innerHTML="";

  const tasks = [
    { id: "currenttasks", label: "Current Tasks" },
    { id: "completedtasks", label: "Completed Tasks" },
    { id: "overduetasks", label: "Overdue Tasks" }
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
    displaycard.appendChild(button);  
  });
  currtasksshow();
} 
async function fetchworkers(){
  const res=await fetch(`${Backendurl}/api/workersinfo`);
  const res1=await res.json();
  return res1;
}

async function currtasksshow(){
  taskscontainer.innerHTML="";
  deaddatediv.innerHTML="";
  const data=await fetchworkers()
  const fdata=data.filter(w=>w.id==id);
  const taskdata=fdata[0].tasksdata;
  const ftaskdata=taskdata.filter(td=>td.update!=="completed");
  ftaskdata.forEach(task => {
    const taskdiv = document.createElement('div');
    taskdiv.id = `task-${task.taskid}`;
    taskdiv.className = "task-card";
    taskdiv.innerHTML = `
    <div id="info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID:</b> ${task.taskid}</span>
    <span><b>Desc:</b> ${task.desc}</span>
    <span><b>DeadLine:</b> ${task.deadline}</span>
    <span><b>TeamId:</b> ${task.teamid}</span>
    <span><b>Progress:</b></span>
    <span>
    <select id="progress">
    <option value="Not started">Not Started</option>
    <option value="In progress">In Progress</option>
    <option value="completed">Completed</option>
    </select>
    </span>
    </div>
  `;
    taskscontainer.appendChild(taskdiv);
    document.getElementById("progress").addEventListener("input",()=>{checkcomp(id,task.taskid,document.getElementById("progress").value)})
  });
}
async function checkcomp(wid,tid,eupdate){
  const data={
    eid:wid,
    id:tid,
    update:eupdate
  }
  await fetch(`${Backendurl}/api/checkcomp`,{
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })

}
async function comptasksshow(){
  taskscontainer.innerHTML="";
  deaddatediv.innerHTML="";
  const data=await fetchworkers()
  const fdata=data.filter(w=>w.id==id);
  const taskdata=fdata[0].tasksdata;
  const ftaskdata=taskdata.filter(td=>td.update==="completed");
  ftaskdata.forEach(task => {
    const taskdiv = document.createElement('div');
    taskdiv.id = `task-${task.taskid}`;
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
    taskscontainer.appendChild(taskdiv);
  });
}
async function overduetasksshow(){
  taskscontainer.innerHTML="";
  deaddatediv.innerHTML="";
  const data=await fetchworkers()
  const fdata=data.filter(w=>w.id==id);
  const taskdata=fdata[0].tasksdata;
  const ftaskdata=taskdata.filter(td=>td.progress=="overdue");
  ftaskdata.forEach(task => {
    const taskdiv = document.createElement('div');
    taskdiv.id = `task-${task.taskid}`;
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
    taskscontainer.appendChild(taskdiv);
  });
}
async function showteammembers() {
  const data=await fetchworkers();
  const teamidfil=data.filter(d=>d.id===id);
  teamidval=teamidfil[0].teamid;
  const fdata=data.filter(w=>w.teamid===teamidval);
  displaycard.innerHTML = "";
  deaddatediv.innerHTML="";
  taskscontainer.innerHTML = "";
  fdata.forEach(worker => {
    const workerdiv = document.createElement("div");

    workerdiv.id = `worker-${worker.id}`;
    workerdiv.className = "worker-card";
    workerdiv.innerHTML = `
      <h3>${worker.name}</h3>
      <p>ID: ${worker.id}</p>
      <p>Age: ${worker.age}</p>
      <p>Team: ${worker.teamid}</p>
    `;
    displaycard.appendChild(workerdiv);});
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
  const data = await fetchworkers();
  const fdata = data.find(w => w.id == id);

  fdata.tasksdata.forEach(task => {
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
  const data = await fetchworkers();
  const fdata = data.find(w => w.id == id);

  const targetDate = new Date(datein);

  fdata.tasksdata.forEach(task => {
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

async function logout() {
  localStorage.removeItem("jwt"); 
  window.location.href = "loginpage.html";
}