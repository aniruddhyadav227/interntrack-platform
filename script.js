const jobs = [
 {id:1,role:"Frontend Developer Intern",company:"PixelCraft Studio",domain:"Development",mode:"Remote",stipend:12000,skills:"HTML CSS JavaScript"},
 {id:2,role:"UI/UX Designer Intern",company:"Mosaic Labs",domain:"Design",mode:"Hybrid",stipend:10000,skills:"Figma Design"},
 {id:3,role:"Python Developer Intern",company:"CodeNest",domain:"Development",mode:"Remote",stipend:15000,skills:"Python APIs"},
 {id:4,role:"Data Analyst Intern",company:"InsightIQ",domain:"Data",mode:"On-site",stipend:8000,skills:"SQL Excel"},
 {id:5,role:"Cybersecurity Intern",company:"ShieldPoint",domain:"Cybersecurity",mode:"Remote",stipend:18000,skills:"Linux Networking"},
 {id:6,role:"Digital Marketing Intern",company:"Northstar Media",domain:"Marketing",mode:"Hybrid",stipend:7000,skills:"SEO Marketing"},
 {id:7,role:"React Developer Intern",company:"CloudSpring",domain:"Development",mode:"Remote",stipend:20000,skills:"React JavaScript"},
 {id:8,role:"Business Analyst Intern",company:"Vertex Consulting",domain:"Data",mode:"On-site",stipend:9000,skills:"Excel Research"}
];

const getData=(key,fallback)=>{
 try{return JSON.parse(localStorage.getItem(key))??fallback}
 catch{return fallback}
};
let saved=getData("it_saved",[]);
let applications=getData("it_apps",[]);
let quick="all";

const $=id=>document.getElementById(id);
const saveData=()=>{
 localStorage.setItem("it_saved",JSON.stringify(saved));
 localStorage.setItem("it_apps",JSON.stringify(applications));
};
const notify=message=>{
 const el=$("toast");
 el.textContent=message;
 el.classList.add("show");
 clearTimeout(notify.timer);
 notify.timer=setTimeout(()=>el.classList.remove("show"),2200);
};

function renderJobs(){
 let list=jobs.filter(job=>{
  const query=$("search").value.toLowerCase();
  const domain=$("domain").value;
  const mode=$("mode").value;
  const text=(job.role+" "+job.company+" "+job.skills).toLowerCase();

  return text.includes(query)&&
   (domain==="all"||job.domain===domain)&&
   (mode==="all"||job.mode===mode)&&
   (quick==="all"||
    (quick==="paid"&&job.stipend>0)||
    (quick==="remote"&&job.mode==="Remote")||
    (quick==="saved"&&saved.includes(job.id)));
 });

 if($("sort").value==="high")list.sort((a,b)=>b.stipend-a.stipend);
 if($("sort").value==="low")list.sort((a,b)=>a.stipend-b.stipend);

 $("empty").hidden=list.length>0;

 $("jobGrid").innerHTML=list.map(job=>`
 <article class="job-card">
  <div class="job-top">
   <div class="company-logo">${job.company[0]}</div>
   <button class="save ${saved.includes(job.id)?"saved":""}" data-save="${job.id}">${saved.includes(job.id)?"♥":"♡"}</button>
  </div>
  <h3>${job.role}</h3>
  <p class="company">${job.company} · ${job.domain}</p>
  <div class="tags">
   <span>${job.mode}</span><span>3 Months</span><span>Paid</span>
  </div>
  <div class="job-info">
   <div>MONTHLY STIPEND<b>₹${job.stipend.toLocaleString("en-IN")}</b></div>
   <div>SKILLS<b>${job.skills.split(" ").slice(0,2).join(" · ")}</b></div>
  </div>
  <div class="job-actions">
   <small>New opportunity</small>
   <button data-apply="${job.id}">Apply ↗</button>
  </div>
 </article>`).join("");

 updateStats();
}

function updateStats(){
 $("totalJobs").textContent=jobs.length;
 $("totalApplied").textContent=applications.length;
 $("totalSaved").textContent=saved.length;
 $("totalInterviews").textContent=applications.filter(a=>a.status==="Interview").length;
}

function renderTracker(){
 const tbody=$("applicationList");
 $("noApplications").hidden=applications.length>0;

 tbody.innerHTML=applications.map(app=>`
 <tr>
  <td>${app.role}</td>
  <td>${app.company}</td>
  <td>${app.date}</td>
  <td><span class="status ${app.status}">${app.status}</span></td>
  <td>
   <button class="action-btn" data-update="${app.id}">Update</button>
   <button class="action-btn" data-delete="${app.id}">Delete</button>
  </td>
 </tr>`).join("");

 ["Applied","Interview","Selected","Rejected"].forEach(status=>{
  const id=status.toLowerCase()+"Count";
  $(id).textContent=applications.filter(a=>a.status===status).length;
 });
 updateStats();
}

$("jobGrid").addEventListener("click",e=>{
 const save=e.target.closest("[data-save]");
 const apply=e.target.closest("[data-apply]");

 if(save){
  const id=Number(save.dataset.save);
  saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];
  saveData();
  renderJobs();
  notify("Bookmark updated!");
 }

 if(apply){
  const job=jobs.find(j=>j.id===Number(apply.dataset.apply));
  if(applications.some(a=>a.jobId===job.id)){
   notify("This application is already tracked!");
   return;
  }

  applications.unshift({
   id:Date.now(),
   jobId:job.id,
   role:job.role,
   company:job.company,
   date:new Date().toLocaleDateString("en-IN"),
   status:"Applied"
  });

  saveData();
  renderTracker();
  notify("Application added successfully!");
 }
});

$("applicationList").addEventListener("click",e=>{
 const update=e.target.closest("[data-update]");
 const del=e.target.closest("[data-delete]");

 if(update){
  const app=applications.find(a=>a.id===Number(update.dataset.update));
  const options=["Applied","Interview","Selected","Rejected"];
  const next=prompt("Enter status: Applied, Interview, Selected or Rejected",app.status);
  if(next===null)return;
  const valid=options.find(s=>s.toLowerCase()===next.trim().toLowerCase());
  if(!valid){notify("Invalid status!");return;}
  app.status=valid;
  saveData();
  renderTracker();
  notify("Status updated!");
 }

 if(del){
  if(confirm("Delete this application?")){
   applications=applications.filter(a=>a.id!==Number(del.dataset.delete));
   saveData();
   renderTracker();
   notify("Application deleted!");
  }
 }
});

["search","domain","mode","sort"].forEach(id=>{
 $(id).addEventListener("input",renderJobs);
 $(id).addEventListener("change",renderJobs);
});

document.querySelectorAll(".filter").forEach(button=>{
 button.addEventListener("click",()=>{
  quick=button.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));
  button.classList.add("active");
  renderJobs();
 });
});

renderJobs();
renderTracker();