const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const name = params.get("name");

const body=document.getElementById("body");
async function fetchworkers(){
  const data=await fetch("http://localhost:3000/api/workersinfo");
  const fdata=await data.json();
  return fdata;
}

async function teamdisplay() {
  const workers = await fetchworkers(); 

  workers.forEach(worker => {
    const hasTask = worker.tasksdata.some(task => task.key === id);

    if (hasTask) {
      console.log("Worker matched:", worker.name);
      const card = document.createElement("div");
      card.className = "worker-card";
      card.innerHTML = `
        <h3>${worker.name}</h3>
        <p>ID: ${worker.id}</p>
        <p>TeamID: ${worker.teamid}</p>
      `;
      
      document.getElementById("tasks-container").appendChild(card);
    }
  });
}