const screen=document.querySelector('#screen'), notice=document.querySelector('#notice');
const key='study-desk-workspace-preview-v1';
const initial={entries:[],questions:[],gotIt:false,verified:false,role:'Infrastructure',session:'One section',lessons:[],story:'',company:'',posting:'',guessed:false};
let data={...initial};
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
const escapeText=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function save(message){try{localStorage.setItem(key,JSON.stringify(data));notice.textContent=message}catch{notice.textContent='Browser storage is unavailable.'}}
const link=(title,route)=>`<a class="link" href="#${route}">${title}</a>`;
const button=(title,action)=>`<button data-action="${action}">${title}</button>`;
const card=(title,body)=>`<section class="card"><h2>${title}</h2>${body}</section>`;
const grid=(...cards)=>'<div class="grid">'+cards.join('')+'</div>';
const chips=terms=>terms.map(t=>`<span class="chip">${t}</span>`).join('');
const roles={
 Infrastructure:['Systems & infrastructure','Run reliable Windows and Linux environments, diagnose failures, and automate repeatable tasks.','PowerShell','Virtualization'],
 Cloud:['Cloud engineering','Provision cloud resources and troubleshoot identity, connectivity, and cost.','AWS networking','Infrastructure as code'],
 Platform:['Platform engineering','Build shared deployment tools and self-service environments for developers.','Containers','CI/CD'],
 Automation:['Automation engineering','Turn repeatable operational procedures into tested scripts and workflows.','PowerShell','Python'],
 'AI infrastructure':['AI infrastructure & enablement','Operate model-serving environments and help teams deploy AI tools reliably.','Linux','Model serving']
};
const tabs=(base,items,current)=>'<div class="tabs">'+items.map(([id,title])=>`<a href="#${base}/${id}" ${id===current?'aria-current="page"':''}>${title}</a>`).join('')+'</div>';
function home(){
 const routes={'One question':'home/review','One section':'path/exams','One exercise':'path/lab'};
 return `<h1>Study sessions</h1><section class="hero"><div><small>YOUR NEXT SESSION</small><h2>${data.session}</h2><p>${{'One question':'Revisit one AWS concept from your review queue.','One section':'Practice a Cloud Practitioner concept and record your confidence.','One exercise':'Investigate a Windows disk-space report.'}[data.session]}</p></div>${link('Start session',routes[data.session])}</section>`+grid(card('Session size','<div class="actions">'+Object.keys(routes).map(t=>`<button data-session="${t}" aria-pressed="${data.session===t}">${t}</button>`).join('')+'</div>'),card('Review queue',data.gotIt?'<p>Your sample review is complete.</p>':`<p>Elasticity · AWS Chapter 1</p>${link('Review concept','home/review')}`),card('Questions for later',`<form data-form="question"><label>Save a question<input name="value" required></label><button>Save question</button></form>${data.questions.map(x=>'<p class="entry">'+escapeText(x)+'</p>').join('')}`),card('Career preparation','<p>Compare roles and connect a job requirement to a lab.</p>'+link('Explore careers','career')));
}
function review(){
 return '<h1>Review queue</h1>'+card('Elasticity','<p>Your app added workers for a rush but kept them after demand fell. What change would bring capacity back in line with demand?</p><details><summary>Check your reasoning</summary><p>Scale in as demand falls. Adding workers handles the surge, but elasticity also releases capacity when it is no longer needed.</p></details><div class="actions">'+button('Got it','got-it')+link('Back to Home','home')+'</div>');
}
function path(tab){
 const menu=tabs('path',[['lessons','My lessons'],['lab','Practice lab'],['exams','Exam prep'],['evidence','Skill evidence']],tab);
 let body;
 if(tab==='lab')body=card('Investigate a low-space report',`<p>A Windows user reports a nearly full C: drive. What would you measure before suggesting cleanup?</p><details><summary>Hint 1</summary><p>Start by confirming which drive is affected and how much space is available.</p></details><details><summary>Hint 2</summary><p>Get-PSDrive can report used and free capacity for a named drive.</p></details><pre>Get-PSDrive -Name C</pre><details><summary>Predict the output, then check</summary><p>Expect drive information including used and free space. This measurement alone cannot identify the file responsible.</p></details><h3>Inspect Outlook data files</h3><pre>Get-ChildItem -LiteralPath $env:LOCALAPPDATA -Filter '*.ost' -File -Recurse</pre><details><summary>Break down the command</summary><p><code>$env:LOCALAPPDATA</code> resolves to the current user's local AppData folder. <code>-LiteralPath</code> uses that path as written. <code>-Filter '*.ost'</code> limits matches, <code>-File</code> returns files, and <code>-Recurse</code> searches subfolders.</p></details><label><span><input type="checkbox" id="verified" ${data.verified?'checked':''}> Verified in my lab</span></label>${link('Reflect in Study Journal','journal/reflect')}`);
 else if(tab==='exams')body='<iframe class="course-workspace" src="./index.html?workspace=course#aws" title="AWS Certified Cloud Practitioner course"></iframe><details><summary>Additional practice preview</summary>'+grid(card('Cloud Practitioner practice','<p>Preview one exam-mode question. Feedback appears when you submit.</p><form data-form="exam"><p>Demand drops overnight. Which action demonstrates elasticity?</p><label><span><input required type="radio" name="answer" value="right"> Release surplus workers</span></label><label><span><input type="radio" name="answer" value="wrong"> Keep every worker running</span></label><label><span><input type="checkbox" name="guess"> I guessed</span></label><button>Submit answer</button></form><p id="exam-result"></p>'),card('Attempt history','<p>Example history · Chapter 1</p><p>Version A &nbsp; 10 / 15</p><p>Version B &nbsp; 13 / 15</p><p class="note">Planned question bank: four versions per quiz. The live course currently rotates two.</p>'))+'</details>';
 else if(tab==='evidence')body=card('Investigate Windows disk usage',`<p><span class="chip">PowerShell</span> ${data.verified?'Verified in my lab':'Awaiting lab verification'}</p><p>Evidence can include a baseline measurement, the command you ran, and how you checked the result.</p><div class="actions">${link('Open lab','path/lab')}${link('Find field notes','journal')}</div>`);
 else body=grid(card('AWS Exam Prep','<p>AWS Certified Cloud Practitioner · CLF-C02</p>'+link('Open course','path/exams')),card('PowerShell','<h3>Investigate a low-space report</h3><p>Follow a support ticket from the initial symptom to a verified finding.</p>'+link('Open practice lab','path/lab')),card('Certification Roadmap','<p>2027–2029 · From IT support to engineering</p><a class="link" href="roadmap.html">Open roadmap</a>'),card('Financial Development','<p>2027 Personal Financial Development Plan</p><a class="link" href="finance.html">Open plan</a>'),card('Personal lessons',`<form data-form="lesson"><label>Lesson title<input name="value" required></label><button>Add lesson</button></form>${data.lessons.map((x,i)=>`<form data-edit="${i}"><label>Title<input name="value" value="${escapeText(x)}" required></label><button>Save edit</button> <button type="button" data-archive="${i}">Archive</button></form>`).join('')}`));
 return '<h1>My Path</h1>'+menu+body;
}
const samples=[
 ['Infrastructure Engineer','Infrastructure','Hybrid','$85,000–$105,000',['PowerShell','Windows Server'],['Terraform']],
 ['Systems Engineer','Infrastructure','Remote','$90,000–$110,000',['PowerShell','Virtualization'],['Linux']],
 ['Cloud Operations Engineer','Cloud','Remote','Pay undisclosed',['AWS networking','Linux'],['Python']]
];
function career(tab){
 const menu=tabs('career',[['roles','Role explorer'],['market','Job market'],['posting','Posting workspace'],['interview','Interview prep'],['company','Company research']],tab);
 let body;
 if(tab==='roles'){
 const [title,desc,...skills]=roles[data.role];
 body='<section class="hero"><div><small>CAREER GOAL</small><h2>Building a path to Systems Engineering</h2><p>Build on troubleshooting experience and explore the work behind each role.</p></div>'+link('Explore postings','career/market')+'</section>'+grid(card('Roles to explore','<div class="actions">'+Object.keys(roles).map(r=>`<button data-role="${r}" aria-pressed="${r===data.role}">${r}</button>`).join('')+'</div>'),card(title,'<p>'+desc+'</p>'+chips(skills)));
 }else if(tab==='market'){
 body=card('Posting snapshot','<p class="note">Three fictional US postings illustrate base pay in USD per year. Figures are sample data.</p><label>Work arrangement<select id="work-filter"><option>All</option><option>Remote</option><option>Hybrid</option></select></label><div id="postings"></div>');
 }else if(tab==='posting'){
 body=grid(card('Posting workspace',`<small>Example role · Infrastructure Engineer</small><p>Maintain Windows servers, investigate capacity alerts, and automate recurring operational checks.</p><p><strong>Required</strong></p>${chips(['Windows Server','PowerShell'])}<p><strong>Preferred</strong></p>${chips(['Terraform'])}<form data-form="posting"><label>Your posting or research notes<textarea name="value" placeholder="Paste a posting or record what you want to ask.">${escapeText(data.posting)}</textarea></label><button>Save notes</button></form>`),card('Connect the requirement to evidence','<h3>PowerShell troubleshooting</h3><p>A disk-space investigation gives you a concrete example of measuring a problem, narrowing its cause, and verifying a result.</p><div class="actions">'+link('Practice the lab','path/lab')+link('Rehearse an interview answer','career/interview')+'</div>'));
 }else if(tab==='interview'){
 body=grid(card('Practice one question','<label>Interview type<select id="interview-type"><option>Technical</option><option>Troubleshooting</option><option>Behavioral</option></select></label><p id="interview-prompt"></p><label>Your response<textarea id="response"></textarea></label>'+button('Show follow-up','followup')+'<p id="followup"></p>'),card('Interview story bank',`<form data-form="story"><label>Experience source<select name="source"><option ${data.source==='Work experience'?'selected':''}>Work experience</option><option ${data.source==='Home lab'?'selected':''}>Home lab</option></select></label><label>Situation, decision, result, verification<textarea name="value" required>${escapeText(data.story)}</textarea></label><button>Save story</button></form>`));
 }else{
 body=card('Company research brief',`<p>Identify the product and its customers. Look for engineering posts, reliability reports, and examples of projects the team owns. Record the source and date for each finding.</p><form data-form="company"><label>Findings and sources<textarea name="value" placeholder="Company, source, evidence, open questions">${escapeText(data.company)}</textarea></label><button>Save brief</button></form><details><summary>Questions to bring to the interview</summary><ul><li>How much time does this team spend on reactive support versus planned engineering?</li><li>What did a recent hire automate in their first six months?</li><li>Who owns on-call coverage and how are incidents reviewed?</li></ul></details>`);
 }
 return '<h1>Career Preparation</h1>'+menu+body;
}
const interviewQA={
 Technical:['Which PowerShell parameters would you use to find Outlook data files beneath AppData?','What changes if you omit -Recurse? Describe a test that would expose the difference.'],
 Troubleshooting:['A user reports a slow PC and low disk space. What would you measure first?','Suppose the largest file is an Outlook cache. What would you verify before proposing cleanup?'],
 Behavioral:['Tell me about a recurring support issue you helped resolve.','Which decision was yours, and what evidence showed the fix lasted?']
};
function updateInterview(){document.querySelector('#interview-prompt').textContent=interviewQA[document.querySelector('#interview-type').value][0];document.querySelector('#followup').textContent=''}
function market(){
 const list=samples.filter(r=>document.querySelector('#work-filter').value==='All'||r[2]===document.querySelector('#work-filter').value);
 const tally=new Map();for(const row of list)for(const term of row[4])tally.set(term,(tally.get(term)||0)+1);
 document.querySelector('#postings').innerHTML=list.map(r=>`<article class="entry"><h3>${r[0]}</h3><small>${r[2]} · US · ${r[3]}</small><p>Required · ${r[4].join(', ')}<br>Preferred · ${r[5].join(', ')}</p></article>`).join('')+'<h3>Recurring requirements</h3><p>'+[...tally].sort((a,b)=>b[1]-a[1]).map(([term,count])=>term+' ('+count+'/'+list.length+')').join(' · ')+'</p>'+link('Explore the infrastructure example','career/posting');
}
function journal(tab){
 const menu=tabs('journal',[['notes','Field notes'],['reflect','New reflection'],['portfolio','Portfolio draft'],['backup','Backup & restore']],tab);
 let body;
 if(tab==='reflect')body=card('Investigate a low-space report','<form data-form="reflection"><label>What did you try?<textarea name="tried" required></textarea></label><label>What happened?<textarea name="result"></textarea></label><label>How did you verify it?<textarea name="verify"></textarea></label><button>Save field note</button></form>');
 else if(tab==='portfolio')body=card('Portfolio draft','<p>Choose a field note to turn into a Markdown draft.</p>'+(data.entries.length?`<label>Field note<select id="draft-note">${data.entries.map((x,i)=>`<option value="${i}">${escapeText(x.tried.slice(0,75))}</option>`).join('')}</select></label><label>Editable Markdown<textarea id="markdown" rows="10"></textarea></label>${button('Download Markdown','markdown')}`:link('Write a field note','journal/reflect')));
 else if(tab==='backup')body=card('Preview workspace backup','<p>Export or restore the notes, settings, lessons, and career research you create in this preview. Your live study history is stored separately.</p>'+button('Download preview backup','backup')+'<label>Restore preview backup<input id="restore" type="file" accept="application/json"></label>');
 else body=card('Search field notes','<label>Command, topic, or keyword<input id="search" type="search" placeholder="e.g. Get-PSDrive"></label><div id="entries"></div>'+link('New reflection','journal/reflect'));
 return '<h1>Study Journal</h1>'+menu+body;
}
function notes(){
 const term=document.querySelector('#search').value.toLowerCase(), entries=data.entries.filter(x=>[x.tried,x.result,x.verify,'PowerShell'].join(' ').toLowerCase().includes(term));
 document.querySelector('#entries').innerHTML=entries.map(x=>`<article class="entry"><small>PowerShell · Disk-space investigation</small><strong>${escapeText(x.tried)}</strong><p>${escapeText(x.result)}</p><p>${escapeText(x.verify)}</p></article>`).join('')||'<p>No matching field notes.</p>';
}
function draft(){const x=data.entries[Number(document.querySelector('#draft-note').value)];document.querySelector('#markdown').value=['# Investigate a low-space report','## Approach',x.tried,'## Result',x.result,'## Verification',x.verify].join('\n\n')}
function render(){
 const [page='home',tab]=location.hash.slice(1).split('/'),area=['career','path','journal'].includes(page)?page:'home';
 if(area==='home' && !tab){location.replace('index.html#home');return}
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+area)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 notice.textContent='';
 screen.innerHTML=area==='career'?career(tab||'roles'):area==='path'?path(tab||'lessons'):area==='journal'?journal(tab||'notes'):tab==='review'?review():home();
 if(document.querySelector('#work-filter'))market();if(document.querySelector('#interview-type'))updateInterview();if(document.querySelector('#entries'))notes();if(document.querySelector('#draft-note'))draft();
}
function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
screen.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.role){data.role=b.dataset.role;save('');render()}
 if(b.dataset.session){data.session=b.dataset.session;save('');render()}
 if(b.dataset.archive!==undefined){data.archivedLessons??=[];data.archivedLessons.push(...data.lessons.splice(Number(b.dataset.archive),1));render();save('Lesson archived.')}
 switch(b.dataset.action){
 case 'got-it':data.gotIt=true;save('');location.hash='home';break;
 case 'followup':document.querySelector('#followup').textContent=interviewQA[document.querySelector('#interview-type').value][1];break;
 case 'backup':download('study-desk-preview.json',JSON.stringify({format:'study-desk-preview-1',data},null,2),'application/json');break;
 case 'markdown':download('disk-space-investigation.md',document.querySelector('#markdown').value,'text/markdown');break;
 }
});
screen.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,fields=new FormData(f),val=String(fields.get('value')??'').trim();
 if(f.dataset.edit!==undefined){if(!val)return;data.lessons[Number(f.dataset.edit)]=val}
 else switch(f.dataset.form){
 case 'reflection':data.entries.unshift(Object.fromEntries(['tried','result','verify'].map(k=>[k,String(fields.get(k)).trim()])));save('');location.hash='journal/notes';return;
 case 'exam':data.guessed=fields.has('guess');if(data.guessed||fields.get('answer')==='wrong')data.gotIt=false;save('Practice recorded.');document.querySelector('#exam-result').textContent=(fields.get('answer')==='right'?'Correct. ':'Incorrect. ')+'Elasticity releases excess capacity as demand falls.'+(data.guessed?' Added to your review queue.':'');return;
 case 'question':if(val)data.questions.push(val);break;
 case 'lesson':if(val)data.lessons.push(val);break;
 case 'story':data.source=fields.get('source');data.story=val;break;
 case 'company':case 'posting':data[f.dataset.form]=val;break;
 }
 render();save('Saved in your preview workspace.');
});
screen.addEventListener('input',e=>{if(e.target.id==='search')notes()});
screen.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='work-filter')market();
 if(el.id==='draft-note')draft();
 if(el.id==='interview-type')updateInterview();
 if(el.id==='verified'){data.verified=el.checked;save('Lab verification updated.')}
 if(el.id==='restore'&&el.files.length){
 try{
 const b=JSON.parse(await el.files[0].text()),v=b.data;
 if(b.format!=='study-desk-preview-1'||!v||!Object.hasOwn(roles,v.role)||!['One question','One exercise','One section'].includes(v.session)||!['lessons','questions','entries'].every(k=>Array.isArray(v[k]))||![...v.lessons,...v.questions].every(x=>typeof x==='string')||!v.entries.every(x=>x&&['tried','result','verify'].every(k=>typeof x[k]==='string'))||!['story','posting','company'].every(k=>typeof v[k]==='string')||(v.archivedLessons&&!Array.isArray(v.archivedLessons)))throw Error();
 if(confirm('Replace this preview workspace with the backup?')){data={...initial,...v};render();save('Preview backup restored.')}
 }catch{notice.textContent='Choose a valid Study Desk preview backup.'}
 }
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
render();
