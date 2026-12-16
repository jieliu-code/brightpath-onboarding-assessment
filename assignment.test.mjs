import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taskCounts,progress} from './core.mjs';

test('assignment snapshots eligible templates and calculates past, today and future plans across roles', async () => {
  const now=new Date(), iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const relative=n=>{const d=new Date(now);d.setDate(d.getDate()+n);return iso(d)}, today=relative(0);
  const task=(id,offset,milestone)=>({id,title:id,instructions:'Complete task',offset,milestone,priority:'Normal',resource:''});
  const templates=[
    {id:'company',name:'Company',category:'Company-wide',department:'',owner:'Sarah',status:'Ready',tasks:[task('pre',-3,'Before Day 1'),task('day',0,'Day 1'),task('post',5,'First Week')]},
    {id:'engineering',name:'Engineering',category:'Department-specific',department:'Engineering',owner:'David',status:'Ready',tasks:[task('engineering-pre',-2,'Before Day 1')]},
    {id:'draft',name:'Draft',category:'Department-specific',department:'Engineering',owner:'David',status:'Draft',tasks:[task('draft-task',0,'Day 1')]},
    {id:'marketing',name:'Marketing',category:'Department-specific',department:'Marketing',owner:'Maya',status:'Ready',tasks:[task('wrong-department',0,'Day 1')]}
  ];
  const existing={id:'existing',name:'Existing',title:'Engineer',department:'Engineering',manager:'David',start:'2000-01-01',tasks:[{...task('existing-task',0,'Day 1'),due:'2000-01-01',done:false}]};
  const store=new Map([['brightpath-v1',JSON.stringify({templates,employees:[existing]})]]), handlers={}, root={innerHTML:''};
  let formValues={}, alerts=[], timers=[], scrollCalls=0;
  globalThis.setTimeout=(fn,delay)=>{const timer={fn,delay,cancelled:false};timers.push(timer);return timer};
  globalThis.clearTimeout=timer=>{if(timer)timer.cancelled=true};
  globalThis.window={addEventListener(){},scrollTo(){scrollCalls++}};
  globalThis.localStorage={getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)};
  globalThis.document={querySelector:s=>s==='#app'?root:s==='#assign-form'?{id:'assign-form'}:s==='.toast'?{remove(){root.innerHTML=root.innerHTML.replace(/<div class="toast"[\s\S]*?<\/div>/,'')}}:null,addEventListener:(type,fn)=>{handlers[type]=fn}};
  globalThis.FormData=class {get(key){return formValues[key]??null} getAll(key){return formValues[key]??[]} has(key){return Boolean(formValues[key])}};
  globalThis.alert=message=>alerts.push(message);
  await import('./app.mjs?assignment-test');
  const html=()=>root.innerHTML;
  const click=(action,extra={})=>handlers.click({target:{closest:()=>({dataset:{action,...extra},classList:{contains:()=>false}})}});
  const change=(id,value)=>handlers.change({target:{id,value}});
  const submit=()=>handlers.submit({preventDefault(){},target:{id:'assign-form'}});
  click('assign');
  formValues={name:'Test',title:'Engineer',department:'Engineering',start:today,checks:[]};
  handlers.change({target:{id:'',closest:()=>true}});
  assert.match(html(),/Company/);assert.match(html(),/Engineering/);assert.match(html(),/Draft/);assert.doesNotMatch(html(),/>Marketing<\/strong>/);
  assert.match(html(),/value="draft"\s+disabled/);
  formValues.checks=['draft','marketing'];submit();
  assert.equal(JSON.parse(store.get('brightpath-v1')).employees.length,1);
  assert.match(alerts.pop(),/at least one ready checklist/);
  change('department-filter','Design');change('status-filter','Completed');click('employee-view',{view:'attention'});
  for(const [name,offset] of [['Past',-1],['Today',0],['Future',8]]){
    click('assign');formValues={name,title:'Engineer',department:'Engineering',start:relative(offset),checks:['company','engineering','draft','marketing']};submit();
    assert.match(html(),/aria-selected="true">All Employees/);
    assert.match(html(),new RegExp('Onboarding assigned to '+name+'\\.'));
    assert.match(html(),/role="status" aria-live="polite"/);
    assert.match(html(),/value="" aria-label="Search employees"/);
    assert.match(html(),new RegExp('<tbody><tr><td><strong>'+name+'</strong>'));
    assert.equal(timers.at(-1).delay,5000);
    const newRow=html().match(/<tbody><tr>([\s\S]*?)<\/tr>/)[1];
    assert.match(newRow,/>0%/);assert.match(newRow,/>Not Started</);assert.doesNotMatch(newRow,/overdue/);
    if(name==='Past'){click('dismiss-toast');assert.equal(timers.at(-1).cancelled,true);assert.doesNotMatch(html(),/Onboarding assigned to Past/)}
    const employee=JSON.parse(store.get('brightpath-v1')).employees.find(e=>e.name===name);
    assert.deepEqual(employee.tasks.map(t=>t.title),['pre','day','post','engineering-pre']);
    assert.deepEqual(employee.tasks.map(t=>t.due),[Math.max(0,offset-3),Math.max(0,offset),Math.max(0,offset+5),Math.max(0,offset-2)].map(relative));
    assert.ok(employee.tasks.every(t=>!t.done&&t.completedAt===null));
    assert.equal(taskCounts(employee.tasks,today).overdue,0);
    assert.equal(progress(employee.tasks).status,'Not Started');assert.equal(progress(employee.tasks).percent,0);
    assert.equal(taskCounts(employee.tasks,relative(1)).overdue,name==='Future'?0:name==='Past'?3:3);
  }
  assert.equal(scrollCalls,3);
  assert.equal(timers.at(-2).cancelled,true);
  timers.at(-1).fn();assert.doesNotMatch(html(),/Onboarding assigned to Future/);
  assert.match(html(),/Total New Hires<\/span><strong>4<\/strong>/);
  assert.match(html(),/Not Started<\/span><strong>4<\/strong>/);
  assert.match(html(),/Needs Attention <span class="late">\(1\)/);
  click('employee-view',{view:'attention'});assert.match(html(),/>Existing<\/strong>/);assert.doesNotMatch(html(),/>Past<\/strong>|>Today<\/strong>|>Future<\/strong>/);
  change('role','Manager');assert.match(html(),/All Employees <span>\(4\)/);assert.match(html(),/Needs Attention <span class="late">\(1\)/);
  const plans=JSON.parse(store.get('brightpath-v1')).employees;
  assert.equal(plans.find(e=>e.id==='existing').tasks[0].due,'2000-01-01');
  const past=plans.find(e=>e.name==='Past');click('employee',{id:past.id});assert.match(html(),/Total Tasks<\/span><strong>4<\/strong>/);assert.match(html(),/Overdue<\/span><strong class="">0<\/strong>/);
  change('role','Employee');change('employee-select',past.id);assert.match(html(),/0%/);assert.match(html(),/4<\/strong> Remaining/);
  const RealDate=globalThis.Date;
  try {
    const tomorrow=new RealDate(`${relative(1)}T12:00:00`);
    globalThis.Date=class extends RealDate {constructor(...args){super(...(args.length?args:[tomorrow.getTime()]))} static now(){return tomorrow.getTime()}};
    change('role','HR');assert.match(html(),/Needs Attention <span class="late">\(3\)/);
    change('role','Manager');assert.match(html(),/Needs Attention <span class="late">\(3\)/);
    click('employee',{id:past.id});assert.match(html(),/Overdue<\/span><strong class="late">3<\/strong>/);
    change('role','Employee');change('employee-select',past.id);assert.match(html(),/Overdue/);
  } finally {globalThis.Date=RealDate}
});
