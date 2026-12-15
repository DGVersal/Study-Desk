const units = [
  {track:"PowerShell",title:"Find Outlook data files",steps:[
    ["Choose the starting folder","$scanRoot = $env:LOCALAPPDATA","Windows supplies the local AppData path for the current account. The equals sign stores that path in a variable.","What changes when Jordan runs this on another account?",["The variable name","The folder path"],1,"The variable name is part of the script. Windows supplies the account-specific path."],
    ["Search beneath AppData","Get-ChildItem -LiteralPath $scanRoot -Filter '*.ost' -File -Recurse","The filter matches OST filenames. -File returns files, and -Recurse follows the directory tree.","An OST is three folders deep. Which parameter reaches it?",["-Recurse","-File"],0,"-File controls what appears in the results. -Recurse controls how far the search travels."],
    ["Interpret the report","FullPath: C:\\Mail\\work.ost\nFolder:   C:\\Mail","Three OST files in one folder produce three entries. Each has its own full path. WinDirStat can scan their shared folder.","Which value would you pass to WinDirStat?",["FullPath","Folder"],1,"Folder selects the directory so you can compare the OST with neighboring files."]]},
  {track:"PowerShell",title:"Investigate a low-space report",steps:[
    ["Establish a baseline","Get-PSDrive -Name C","Scenario: a user reports a slow PC. The C drive shows 190 GB used and 10 GB free. Record the measurement before investigating the cause.","What does this measurement establish?",["The drive has limited free space","Outlook caused the slowdown"],0,"A capacity reading describes available space. You still need evidence about which files occupy it."],
    ["Decide what to inspect","C:\\Mail\\archive.ost   18 GiB","A folder scan shows an 18 GiB file. You want to explain its role before recommending cleanup.","What would you check next?",["Whether the filename sounds old","Whether an Outlook profile uses it"],1,"A profile check helps establish use. A filename or size alone cannot do that."]]},
  {course:"CLF-C02",track:"AWS Cloud Practitioner",title:"Understand shared responsibility",steps:[
    ["Who manages the guest OS?","Scenario: a Windows Server virtual machine on Amazon EC2.","AWS operates the underlying physical infrastructure. For a self-managed EC2 instance, the customer maintains the operating system inside the virtual machine.","Who schedules guest OS patches in this scenario?",["The customer","The datacenter operator"],0,"The customer administers the guest OS on a self-managed EC2 instance."],
    ["Apply the boundary","Scenario: a failed physical disk in an AWS datacenter.","Think about who can physically service the hardware that hosts your instance.","Who replaces the physical disk?",["The EC2 customer","AWS"],1,"AWS operates the physical infrastructure."]]}
];
const app=document.querySelector('#app'), statusBox=document.querySelector('#status');
const key='dgversal-study-v1';
let s={unit:0,positions:{},passed:{},entries:[],draft:'',customLessons:[],lessonStatus:{},openingPage:'desk',pdfZoom:100};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved && Array.isArray(saved.entries)) Object.assign(s,saved)}catch{}
let view=({'#aws':'clf','#learning-path':'path','#home':'desk'})[window.location?.hash]||s.openingPage,feedback='';
const embeddedCourse=window.parent!==window && new URLSearchParams(location.search).get('workspace')==='course';
document.documentElement.classList.toggle('embedded-course',embeddedCourse);
const profileButton=document.querySelector('#profile-options');
const workspaceNav=document.querySelector('#workspace-nav');
const settingsNav=document.querySelector('#settings-nav');
const settings={
 openingPage:{title:'Opening page',choices:[['desk','Home'],['path','My Path'],['journal','Study Journal']]},
 pdfZoom:{title:'Default PDF zoom',choices:[50,75,100,125,150,175,200].map(value=>[value,value+'%'])}
};
let settingsPage='workspace';
function showSidebar(page){
 settingsPage=page;
 const inWorkspace=page==='workspace';
 document.querySelector('#sidebar-label').textContent=settings[page]?.title.toUpperCase() ?? (inWorkspace?'WORKSPACE':'OPTIONS');
 workspaceNav.hidden=!inWorkspace;
 settingsNav.hidden=inWorkspace;
 profileButton.setAttribute('aria-expanded',String(!inWorkspace));
 if(inWorkspace) return;
 settingsNav.replaceChildren();
 function addRow(title,activate){
   const row=document.createElement('button');
   row.textContent=title;
   row.onclick=activate;
   settingsNav.append(row);
   return row;
 }
 const backLabel=page==='options'?'Back to workspace':'Back to options';
 const back=addRow('←',backInOptions);
 back.className='options-back';
 back.setAttribute('aria-label',backLabel);
 back.title=backLabel;
 if(page==='options'){
   for(const [key,setting] of Object.entries(settings)){
     addRow(setting.title,()=>showSidebar(key));
   }
   const exportRow=addRow('Export journal as Markdown',null);
   exportRow.dataset.action='export';
   exportRow.disabled=!s.entries.length;
 }else{
   for(const [value,title] of settings[page].choices){
     const row=addRow(title,()=>{
       s[page]=value;
       save();
       showSidebar(page);
     });
     row.setAttribute('aria-pressed',String(s[page]===value));
     row.classList.toggle('active',s[page]===value);
   }
 }
 (settingsNav.querySelector('.active') ?? settingsNav.firstElementChild).focus();
}
profileButton.onclick=()=>showSidebar(settingsPage==='workspace'?'options':'workspace');
function backInOptions(){
 if(settingsPage==='options'){showSidebar('workspace');profileButton.focus()}
 else showSidebar('options');
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && settingsPage!=='workspace') backInOptions();
});
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{statusBox.textContent='Browser storage is unavailable. Export your journal before closing.'}}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,cls='')=>'<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
const progress=i=>units[i].steps.filter((_,j)=>s.passed[i+'-'+j]).length;
function standaloneLessons(){
 return Array.from(units.entries()).filter(([,lesson])=>!lesson.course);
}
const statusNames=['Not started yet','In progress','Completed'];
function currentCustom(){
 return s.customLessons.find(item=>item.id===s.focus);
}
function lessonStatus(id){
 if(s.lessonStatus[id]) return s.lessonStatus[id];
 if(id==='aws'){
   if(state.scores.final) return 'Completed';
   if(Object.keys(state.read).length || Object.keys(state.attempts).length) return 'In progress';
 }
 if(id.startsWith('unit-')){
   const index=Number(id.slice(5)), count=progress(index);
   if(count===units[index].steps.length) return 'Completed';
   if(count || s.positions[index]) return 'In progress';
 }
 return 'Not started yet';
}
function startLesson(id){
 if(lessonStatus(id)==='Not started yet') s.lessonStatus[id]='In progress';
}
function statusBadge(id){
 const status=lessonStatus(id);
 return `<span class="lesson-status" data-state="${esc(status)}">${esc(status)}</span>`;
}
function statusSelect(id,title){
 const options=statusNames.map(name=>`<option${lessonStatus(id)===name?' selected':''}>${name}</option>`).join('');
 return `<label class="lesson-status-field">Lesson status <select data-state="${esc(lessonStatus(id))}" data-status="${esc(id)}" aria-label="Status for ${esc(title)}">${options}</select></label>`;
}
function lessonTypeIcon(track){
 let drawing;
 switch(track.trim().toLowerCase()){
   case 'aws':
     drawing='<path d="M6.5 15a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.3 7a4 4 0 0 1 .2 8Z"/><path d="M12 15v4M7 19h10"/>';
     break;
   case 'powershell':
     drawing='<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 8h18M6.5 11l3 2.5-3 2.5M13 16h4"/>';
     break;
   default:
     drawing='<path d="M5 3h12a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2ZM4 17h15M8 7h7M8 10h5"/>';
 }
 return `<svg class="lesson-type-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
}
function groupedLessons(){
 const groups=new Map();
 function add(track,title,id,button){
   if(!groups.has(track)) groups.set(track,[]);
   groups.get(track).push(`<div class="row lesson-row"><strong>${esc(title)}</strong>${id ? statusBadge(id) : ''}${button}</div>`);
 }
 for(const [index,lesson] of standaloneLessons()){
   add(lesson.track,lesson.title,'unit-'+index,btn('Open lesson','open-'+index));
 }
 add('AWS','AWS Exam Prep','aws','<button data-view="clf">Open course</button>');
 add('Certifications','Certification Roadmap · 2027–2029',null,'<a href="roadmap.html">Open roadmap</a>');
 add('Financial Development','2027 Personal Financial Development Plan',null,'<a href="finance.html">Open plan</a>');
 for(const item of s.customLessons){
   add(item.track,item.title,item.id,btn('Open lesson','custom-'+item.id));
 }
 return Array.from(groups,([track,rows])=>
   `<section class="lesson-group"><h3>${lessonTypeIcon(track)}<span>${esc(track)}</span></h3>${rows.join('')}</section>`
 ).join('');
}
function lessonForm(){
 return `<details class="lesson-add"><summary>Add lesson</summary>
 <form id="add-lesson"><label>Lesson title<input name="title" required maxlength="140"></label>
 <label>Technology or topic<input name="track" required maxlength="80" list="lesson-topics" placeholder="e.g. Virtualization"></label>
 <datalist id="lesson-topics">${[...new Set(['PowerShell','AWS',...s.customLessons.map(item=>item.track)])].map(track=>`<option value="${esc(track)}"></option>`).join('')}</datalist>
 <label>Study notes (optional)<textarea name="notes" rows="3"></textarea></label>
 <button type="submit" class="primary">Save lesson</button></form></details>`;
}
function dashboard(i,j){
 const unit=units[i];
 const entries=s.entries.length;
 const recent=s.entries.at(-1);
 const sections=course.reduce((n,c)=>n+c.sections.length,0);
 const studied=course.reduce((n,_,k)=>n+readCount(k),0);
 const quizzes=course.filter((_,k)=>state.scores[k]).length;
 const labRows=standaloneLessons().map(([k,u])=>`
   <div class="lab-row"><div><strong>${esc(u.title)}</strong><small>${esc(u.track)} · ${progress(k)}/${u.steps.length} checks</small></div>${btn(progress(k)?'Review':'Study','open-'+k)}</div>`).join('');
 const custom=currentCustom();
 const awsFocus=s.focus==='aws';
 const quiz=state.attempts[state.quiz];
 const title=awsFocus?(state.screen==='quiz'&&quiz?(state.quiz==='final'?'Final practice quiz':label(Number(state.quiz))+' quiz'):state.screen==='reading'?course[state.chapter].title:'Cloud Practitioner exam prep'):(custom?.title ?? unit.title);
 const detail=awsFocus?(state.screen==='quiz'&&quiz?(quiz.finished?'Quiz results':'Question '+(quiz.index+1)+' of '+quiz.items.length):state.screen==='reading'?course[state.chapter].sections[state.positions[state.chapter]||0][1]:'Course outline'):custom?lessonStatus(custom.id):unit.steps[j][0]+' · Section '+(j+1)+' of '+unit.steps.length;
 return `<div class="dashboard"><div class="desk-heading"><div><p class="tag">PERSONAL DASHBOARD</p><h1>Home</h1></div><time>${new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</time></div>
 <section class="focus-card"><div class="focus-copy"><p class="tag">CURRENT STUDY · ${awsFocus?'AWS CLF-C02':esc((custom?.track ?? unit.track).toUpperCase())}</p><h2>${esc(title)}</h2><p>${esc(detail)}</p>${awsFocus?'<button data-view="clf">Continue course</button>':btn('Open lesson',custom?'custom-'+custom.id:'open-'+i)}</div>
 <div class="cover-art" aria-hidden="true"><div class="sheet sheet-back"></div><div class="sheet sheet-mid"></div><div class="sheet sheet-top"><i></i><b>DG</b><span></span></div></div></section>
 <div class="widgets"><section class="widget exam"><p class="tag">CERTIFICATION</p><h2>AWS Exam Prep</h2><p class="sub">Cloud Practitioner · CLF-C02</p><div class="exam-metric"><strong>${studied}</strong><span>/ ${sections} sections studied</span></div><progress aria-label="AWS reading progress" max="${sections}" value="${studied}"></progress><p class="meta">${quizzes} of ${course.length} chapter and appendix quizzes complete</p><button data-view="clf">Open course</button></section>
 <section class="widget labs"><p class="tag">PRACTICAL SKILLS</p><h2>Additional Studies</h2>${labRows}<button data-view="path">View My Path</button></section>
 <section class="widget notes"><div><p class="tag">STUDY JOURNAL · ${entries} ${entries===1?'ENTRY':'ENTRIES'}</p><h2>${recent?'Latest reflection':'Your field notes'}</h2><p class="excerpt">${recent?esc(recent.text):'Record what you tried, what worked, and what you want to investigate next.'}</p>${recent?'<small>'+esc(recent.lesson)+' · '+esc(recent.date)+'</small>':''}</div><button data-view="journal">${recent?'Open journal':'Write first entry'}</button></section></div></div>`;
}
function go(v){if(v==='clf') startLesson('aws');if(v==='clf'||v==='lesson'){s.focus=v==='clf'?'aws':'lab';save()}if(v==='desk' && location.hash) history.replaceState(null,'',location.pathname+location.search);view=v;feedback='';statusBox.textContent='';render();window.scrollTo(0,0)}
function render(){
 const exportRow=settingsNav.querySelector('[data-action="export"]');
 if(exportRow) exportRow.disabled=!s.entries.length;
 const i=s.unit,u=units[i],j=s.positions[i]||0,step=u.steps[j],done=s.passed[i+'-'+j];
 const parentView = ['clf','lesson','custom'].includes(view) ? 'path' : view;
 document.querySelectorAll('aside nav [data-view]').forEach(b=>{
   b.classList.toggle('active', b.dataset.view===parentView);
   if(b.dataset.view===parentView) b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current');
 });
 if(view==='clf') return renderClf();
 if(view==='desk')app.innerHTML=dashboard(i,j)+`
   <div class="widgets dashboard-additions">
     <section class="widget"><h2>Study sessions</h2><p>Choose a session size, revisit a concept, or save a question for later.</p><a href="preview.html#home/session">Open study tools</a></section>
     <section class="widget"><h2>Career Preparation</h2><p>Explore engineering roles, research companies, and practice interview questions.</p><a href="preview.html#career">Open Career Preparation</a></section>
     <section class="widget"><h2>Financial Development</h2><p>Follow your 2027 plan one reading, lesson, and weekly check-in at a time.</p><a href="finance.html">Open financial plan</a></section>
     <section class="widget"><h2>Certification Roadmap</h2><p>Plan your exams and labs for 2027–2029.</p><a href="roadmap.html">Open roadmap</a></section>
   </div>`;
 if(view==='path')app.innerHTML='<h1>My Path</h1><p class="sub">Build on Windows support experience, then apply it to infrastructure and cloud.</p><section class="card"><h2>My Lessons</h2>'+lessonForm()+groupedLessons()+'</section><section class="card"><h2>Goals</h2><p>My goal is to move beyond IT support, grow my technical skills, and build a career in engineering.</p></section>';
 if(view==='lesson')app.innerHTML=(i===2?'<button data-view="clf">Back to AWS exam prep</button>':'<button data-view="path">Back to My Path</button>')+'<h1>'+u.title+'</h1><p class="sub">'+u.track+' · Section '+(j+1)+' of '+u.steps.length+'</p>'+statusSelect(u.course?'aws':'unit-'+i,u.course?'AWS Exam Prep':u.title)+'<section class="card"><h2>'+step[0]+'</h2><pre>'+esc(step[1])+'</pre><p>'+step[2]+'</p><h3>'+step[3]+'</h3>'+step[4].map((a,k)=>btn(a,'answer-'+k,'choice')).join('')+'<div aria-live="polite" class="feedback">'+(feedback||(done?'Check completed. '+step[6]:''))+'</div><div class="actions">'+(j?btn('Previous section','back'):'')+(done?btn(j===u.steps.length-1?'Reflect in journal':'Next section','next','primary'):'')+(i===2?'<button data-view="clf">Pause lesson</button>':'<button data-view="path">Pause lesson</button>')+'</div></section><section class="card"><h3>Study with AI</h3><p>Copy a prompt with this section and your progress to discuss it with your AI study partner.</p>'+btn('Copy study prompt','mentor')+'<div id="prompt"></div></section>';
 if(view==='custom'){
   const item=currentCustom();
   app.innerHTML=`<button data-view="path">Back to My Path</button><p class="tag">${esc(item.track)}</p><h1>${esc(item.title)}</h1><section class="card">${statusSelect(item.id,item.title)}${item.notes?`<p class="lesson-notes">${esc(item.notes)}</p>`:''}<button data-view="journal">Reflect in journal</button></section>`;
 }
 if(view==='journal')app.innerHTML='<h1>Study Journal</h1><p class="sub">Record what you observed, what you tried, and what you want to check next.</p><section class="card"><label for="note"><strong>New entry</strong></label><p class="meta">Current lesson · '+esc(currentCustom()?.title ?? u.title)+'</p><textarea id="note" placeholder="What clicked for you in this lesson?">'+esc(s.draft)+'</textarea><div class="actions">'+btn('Save entry','save-note','primary')+'</div></section><section class="card"><div class="row"><h2>Journal entries</h2>'+(s.entries.length?btn('Export Markdown','export'):'')+'</div>'+(s.entries.length?s.entries.slice().reverse().map(e=>'<article class="entry"><small>'+esc(e.date)+' · '+esc(e.lesson)+'</small>'+esc(e.text)+'</article>').join(''):'<p>Your saved reflections will appear here.</p>')+'</section>';
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='add-lesson') return;
 e.preventDefault();
 const form=e.target;
 for(const name of ['title','track']){
   const field=form.elements.namedItem(name);
   if(!field.value.trim()){field.value='';field.reportValidity();return}
 }
 const title=form.elements.title.value.trim(), topic=form.elements.track.value.trim();
 const tracks=['PowerShell','AWS',...s.customLessons.map(item=>item.track)];
 const track=tracks.find(value=>value.toLowerCase()===topic.toLowerCase()) ?? topic;
 const id=crypto.randomUUID();
 s.customLessons.push({id,title,track,notes:form.elements.notes.value.trim()});
 save();render();
 app.querySelector(`[data-action="custom-${id}"]`).focus();
 statusBox.textContent='Lesson added.';
});
document.addEventListener('change',e=>{
 const id=e.target.dataset.status;
 if(!id || !statusNames.includes(e.target.value)) return;
 s.lessonStatus[id]=e.target.value;
 e.target.dataset.state=e.target.value;
 save();
 statusBox.textContent='Lesson status saved.';
});
document.addEventListener('input',e=>{if(e.target.id==='note'){s.draft=e.target.value;save()}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;if(embeddedCourse && b.dataset.view==='path'){window.parent.location.hash='path/lessons';return}
 if(b.dataset.view){showSidebar('workspace');return go(b.dataset.view)}
 if(b.type==='submit' && b.form) return;
 if(b.dataset.clf) return handleClf(b.dataset.clf);
 if(!b.dataset.action)return;
 const action=b.dataset.action,[verb,n]=action.split('-'),i=s.unit,j=s.positions[i]||0,u=units[i],step=u.steps[j];
 if(verb==='custom'){s.focus=action.slice(7);startLesson(s.focus);save();return go('custom')}
 if(verb==='open'){s.unit=Number(n);startLesson(units[s.unit].course?'aws':'unit-'+n);save();return go('lesson')}
 if(['desk','journal'].includes(action))return go(action);
 if(verb==='answer'){const right=Number(n)===step[5];if(right)s.passed[i+'-'+j]=true;feedback=(right?'Correct. ':'Try again. ')+step[6];save();return render()}
 if(action==='back'||action==='next'){if(action==='next'&&j===u.steps.length-1)return go('journal');s.positions[i]=j+(action==='next'?1:-1);save();return go('lesson')}
 if(action==='save-note'){if(!s.draft.trim()){statusBox.textContent='Write a reflection before saving.';return} s.entries.push({date:new Date().toLocaleDateString(),lesson:currentCustom()?.title ?? u.title,text:s.draft.trim()});s.draft='';save();render();statusBox.textContent='Journal entry saved.'}
 if(action==='export'){const md='# Study Journal\n\n'+s.entries.map(e=>'## '+e.date+' — '+e.lesson+'\n\n'+e.text).join('\n\n');const url=URL.createObjectURL(new Blob([md],{type:'text/markdown'}));const a=document.createElement('a');a.href=url;a.download='study-journal.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 if(action==='mentor'){const prompt='I am building infrastructure skills from Windows support experience. Study one section with me at my pace. My lesson is '+u.title+' and my current section is '+step[0]+'. Example: '+step[1]+'. My knowledge check: '+step[3]+'. I have completed '+progress(i)+' of '+u.steps.length+' checks in this lesson. Ask me to explain my reasoning and wait for my answer.';try{await navigator.clipboard.writeText(prompt);statusBox.textContent='Study prompt copied.'}catch{document.querySelector('#prompt').innerHTML='<pre>'+esc(prompt)+'</pre>'}}
});
if(view==='clf'){startLesson('aws');save()}
render();
