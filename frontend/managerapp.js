const displaycard = document.getElementById("displaycard");
const taskscontainer = document.getElementById("tasks-container");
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
  type = "manlogin"
  taskoptions();
  const wb = document.getElementById("welcomebar");
  const manname = await fetchmanagername();
  wb.textContent = `Welcome ${manname}`
};
let Backendurl="http://10.107.51.66:3000"
async function fetchtasks() {
  const data = await fetch(`${Backendurl}/api/tasksinfo`);
  const fdata = await data.json();
  const f1data = fdata.filter(manager => manager.managerid === id);
  return f1data;
}
async function fetchworkers() {
  const data = await fetch(`${Backendurl}/api/workersinfo`);
  const fdata = await data.json();
  const f1data = fdata.filter(worker => worker.managerid === id);
  return f1data;
}
async function addworkerfetch() {
  const data = await fetch(`${Backendurl}/api/workersinfo`);
  const fdata = await data.json();
  return fdata;
}
async function fetchmanagername() {
  const data = await fetch(`${Backendurl}/api/managersinfo`);
  const fdata = await data.json();
  const manager = fdata.find(m => m.id === id);
  return manager ? manager.name : "";
}


function taskoptions() {
  displaycard.innerHTML = "";
  taskscontainer.innerHTML = "";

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
      if (task.id === "currenttasks") {
        currtasksshow();
      }
      else if (task.id === "completedtasks") {
        comptasksshow();
      }
      else {
        overduetasksshow();
      }
    });
    displaycard.appendChild(button);
  });
  currtasksshow();
}

async function showUnassignedTasks() {
  displaycard.innerHTML = "";
  taskscontainer.innerHTML = "";
  const taskdata = await fetchtasks();
  unalloteddata = taskdata.filter(c => c.alloted === "Unalloted");
  if(unalloteddata.length===0){
    displaycard.innerHTML="";
    taskscontainer.innerHTML="";
    displaycard.innerHTML=`
    <H1  style="text-align: center; color:Red">No Tasks Found</H1>
    `
  }

  unalloteddata.forEach(task => {

    const taskdiv = document.createElement('div');
    taskdiv.className = "task-card";
    taskdiv.id = `task-${task.taskid}`;
    taskdiv.innerHTML = `
      <h3>Task Name: ${task.taskname}</h3>
      <p>ID: ${task.taskid}</p>
      <p>Desc: ${task.desc}</p>
      <p>DeadLine: ${task.deadline}</p>
      <p>Team ID: <input type="text" id="team-${task.taskid}" placeholder="Enter team id"></p>
    `;

    taskscontainer.appendChild(taskdiv);  // <-- IMPORTANT FIX
    const input = document.getElementById(`team-${task.taskid}`);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        assaignteam(task.taskid, input.value);
      }
    });


  });
}


async function assaignteam(taskid, teamidval) {
  const data = {
    id: taskid,
    teamid: teamidval,
    alloted: "Alloted"
  }
  const teamdata = await fetchworkers();
  const fteamdata = teamdata.filter(c => c.teamid === teamidval);
  if (fteamdata.length != 0) {
    const res = await fetch(`${Backendurl}/api/assaigntask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    const res2 = await fetch(`${Backendurl}/api/assaigntoemployee`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      taskid,
      teamid: teamidval
    })
  });
    await showUnassignedTasks();
  }
  else {
    taskscontainer.innerHTML = "";
    alert("No Employee with given Team Id Found!");
    await showUnassignedTasks();
  }
}

async function currtasksshow() {
  taskscontainer.innerHTML = "";
  const data = await fetchtasks();
  const fdata = data.filter(d => d.progress === "current" && d.alloted === "Alloted");

  fdata.forEach(task => {
    const taskdiv = document.createElement('div');

    // Assign unique id like task-12345
    taskdiv.id = `task-${task.taskid}`;

    // Optional: add a class for styling
    taskdiv.className = "task-card";

    // Add content inside card
    taskdiv.innerHTML = `
    <div id="info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID:</b> ${task.taskid}</span>
    <span><b>Desc:</b> ${task.desc}</span>
    <span><b>DeadLine:</b> ${task.deadline}</span>
    <span><b>TeamId:</b> ${task.teamid}</span>
    
    </div>
  `;
    // Append to display area
    taskscontainer.appendChild(taskdiv);
  });
}



async function comptasksshow() {
  taskscontainer.innerHTML = "";
  const data = await fetchtasks();
  const fdata = data.filter(d => d.progress === "completed" && d.alloted === "Alloted");
  fdata.forEach(task => {
    const taskdiv = document.createElement('div');

    // Assign unique id like task-12345
    taskdiv.id = `task-${task.taskid}`;

    // Optional: add a class for styling
    taskdiv.className = "task-card";

    // Add content inside card
    taskdiv.innerHTML = `
    <div id="info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID:</b> ${task.taskid}</span>
    <span><b>Desc:</b> ${task.desc}</span>
    <span><b>DeadLine:</b> ${task.deadline}</span>
    <span><b>TeamId:</b> ${task.teamid}</span>
    </div>
  `;
    // Append to display area
    taskscontainer.appendChild(taskdiv);
  });
}


async function overduetasksshow() {
  taskscontainer.innerHTML = "";
  const data = await fetchtasks();
  const fdata = data.filter(d => d.progress === "over due" && d.alloted === "Alloted");
  fdata.forEach(task => {
    const taskdiv = document.createElement('div');

    // Assign unique id like task-12345
    taskdiv.id = `task-${task.taskid}`;

    // Optional: add a class for styling
    taskdiv.className = "task-card";

    // Add content inside card
    taskdiv.innerHTML = `
    <div id="info">
    <span><b>Task Name:</b> ${task.taskname}</span>
    <span><b>ID:</b> ${task.taskid}</span>
    <span><b>Desc:</b> ${task.desc}</span>
    <span><b>DeadLine:</b> ${task.deadline}</span>
    <span><b>TeamId:</b> ${task.teamid}</span>
    </div>
  `;

    // Append to display area
    taskscontainer.appendChild(taskdiv);
  });
}


async function showworkers() {
  displaycard.innerHTML = "";
  taskscontainer.innerHTML = "";

  const data = await fetchworkers();

  data.forEach(worker => {
    const workerdiv = document.createElement("div");

    workerdiv.id = `worker-${worker.id}`;
    workerdiv.className = "worker-card";
    workerdiv.innerHTML = `
      <h3>${worker.name}</h3>
      <p>ID: ${worker.id}</p>
      <p>Age: ${worker.age}</p>
      <p>Team: ${worker.teamid}</p>
      <br>
      <button title="Remove Employee" id="worker-${worker.id}" >&#x1F5D1</button>
    `;
    displaycard.appendChild(workerdiv);
    document.getElementById(`worker-${worker.id}`).addEventListener("click",()=>{
      let k=confirm("Do You Want To Remove Employee?");
      if(k){
      removeemployeedata(worker.id);
    }
    else{
      return showworkers();
    }
    });
  });

  const addBtn = document.createElement("button");
  addBtn.id = "add-worker-btn";
  addBtn.innerHTML = "+";

  addBtn.onclick = function () {
    addworker();
  };

  displaycard.appendChild(addBtn);
}

function logout() {
  localStorage.removeItem("jwt"); // delete JWT token
  window.location.href = "loginpage.html";
}

async function addworker() {
  displaycard.innerHTML = "";
  taskscontainer.innerHTML = "";

  displaycard.innerHTML = `
  <div class="form-container">
    <h2>Add Employee</h2>

    <form id="workerForm" enctype="multipart/form-data">

        <label>Name</label>
        <input type="text" id="name" required>

        <label>Age</label>
        <input type="number" id="age" required>

        <label>ID</label>
        <input type="text" id="idField" required>

        <label>Salary</label>
        <input type="number" id="salary" required>

        <label>Gender</label>
        <select id="gender" required>
            <option value="">Select gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
        </select>

        <label>Image File</label>
        <input type="file" id="image" name="image" accept="image/*" required>

        <label>Email</label>
        <input type="email" id="email" required>

        <label>Mobile Number</label>
        <input type="text" id="mobno" required>

        <label>Address</label>
        <textarea id="Address" required></textarea>

        <label>Team ID</label>
        <input type="text" id="teamid" required>

        <label>Set Password</label>
        <input type="password" id="enterpass" required>

        <label>Reset Password</label>
        <input type="password" id="reenterpass" required>

        <button type="submit">Submit</button>
    </form>
  </div>
  `;
  document.getElementById("workerForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const enterpass = document.getElementById("enterpass").value;
    const reenterpass = document.getElementById("reenterpass").value;

    if (enterpass !== reenterpass) {
      alert("Passwords did not Match");
      return;
    }
      const tempteamid = document.getElementById("teamid").value;
      const allworkers = await addworkerfetch();
      const teamWorkers = allworkers.filter(w => w.teamid == tempteamid);
  
      if (teamWorkers.length > 0 && teamWorkers[0].managerid !== id) {
        alert("Team id is under another manager");
        return; // stop form submission
      }

  const formData = new FormData();
  formData.append("name", document.getElementById("name").value);
  formData.append("age", document.getElementById("age").value);
  formData.append("id", document.getElementById("idField").value);
  formData.append("salary", document.getElementById("salary").value);
  formData.append("gender", document.getElementById("gender").value);
  formData.append("image", document.getElementById("image").files[0]); // FILE!!
  formData.append("email", document.getElementById("email").value);
  formData.append("mobno", document.getElementById("mobno").value);
  formData.append("Address", document.getElementById("Address").value);
  formData.append("teamid", document.getElementById("teamid").value);
  formData.append("managerid", id);
  formData.append("password", reenterpass);

  const res = await fetch(`${Backendurl}/api/addworker`, {
    method: "POST",
    body: formData     // no headers needed
  });

  const result = await res.text();

  if (result === "Duplicate Data Not Saved") {
    alert("Duplicate Employee ID!");
  } else {
    showworkers();
  }
});

}

async function removeemployeedata(eid){
  const res=await fetch(`${Backendurl}/api/deleteworker`,{
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body:JSON.stringify({id:eid})
  })
  const result =await res.text();
  if(result==="Worker Not Found"){
    alert("Employee Data Not Found");
   return showworkers();
  }
  alert("Employee Data Deleted");
  showworkers();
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