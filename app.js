(function(){
'use strict';
var PAPERS=['Letter','A4'];
var NAME_LIMIT=40, YEARS_LIMIT=24, TITLE_LIMIT=60;
// id order: 0 self; 1 father, 2 mother; 3-6 grandparents; 7-14 great-grandparents.
var PERSONS=[
  {id:0, label:'You', short:'YOU', gen:0, within:0},
  {id:1, label:'Father', short:'FATHER', gen:1, within:0},
  {id:2, label:'Mother', short:'MOTHER', gen:1, within:1},
  {id:3, label:"Father's father", short:"FATHER'S FATHER", gen:2, within:0},
  {id:4, label:"Father's mother", short:"FATHER'S MOTHER", gen:2, within:1},
  {id:5, label:"Mother's father", short:"MOTHER'S FATHER", gen:2, within:2},
  {id:6, label:"Mother's mother", short:"MOTHER'S MOTHER", gen:2, within:3},
  {id:7, label:"Father's father's father", short:"FATHER'S FATHER'S FATHER", gen:3, within:0},
  {id:8, label:"Father's father's mother", short:"FATHER'S FATHER'S MOTHER", gen:3, within:1},
  {id:9, label:"Father's mother's father", short:"FATHER'S MOTHER'S FATHER", gen:3, within:2},
  {id:10, label:"Father's mother's mother", short:"FATHER'S MOTHER'S MOTHER", gen:3, within:3},
  {id:11, label:"Mother's father's father", short:"MOTHER'S FATHER'S FATHER", gen:3, within:4},
  {id:12, label:"Mother's father's mother", short:"MOTHER'S FATHER'S MOTHER", gen:3, within:5},
  {id:13, label:"Mother's mother's father", short:"MOTHER'S MOTHER'S FATHER", gen:3, within:6},
  {id:14, label:"Mother's mother's mother", short:"MOTHER'S MOTHER'S MOTHER", gen:3, within:7}
];
var PARENTS={0:[1,2],1:[3,4],2:[5,6],3:[7,8],4:[9,10],5:[11,12],6:[13,14]};
var GEN_X=[1,27,53,79], GEN_W=[20,21,21,20];
var BOX_H_PCT=9.5;
var SAMPLE={
  title:'The Morgan Family — Ancestors of Alex Morgan',
  paper:'Letter',
  people:[
    {name:'Alex Morgan',years:'1990–'},
    {name:'James Morgan',years:'1962–2020'},
    {name:'Mary Morgan',years:'1965–'},
    {name:'Robert Morgan',years:'1938–2011'},
    {name:'Ellen Morgan',years:'1941–2018'},
    {name:'Thomas Reed',years:'1940–2005'},
    {name:'Grace Reed',years:'1943–'},
    {name:'William Morgan',years:'1912–1990'},
    {name:'Sarah Morgan',years:'1916–1998'},
    {name:'Henry Blake',years:'1910–1985'},
    {name:'Clara Blake',years:'1914–2001'},
    {name:'John Reed',years:'1915–1988'},
    {name:'Anna Reed',years:'1919–2004'},
    {name:'Peter Doyle',years:'1913–1992'},
    {name:'Rose Doyle',years:'1918–2009'}
  ]
};
function str(v){return v==null?'':String(v);}
function personById(id){for(var i=0;i<PERSONS.length;i++){if(PERSONS[i].id===id)return PERSONS[i];}return null;}
function centerYPct(p){var count=Math.pow(2,p.gen);return ((p.within+0.5)/count)*100;}
function entry(state,id){
  var people=(state&&state.people)||[];
  var e=people[id]||{};
  return {name:str(e.name),years:str(e.years)};
}
function validate(state){
  state=state||{};
  var errors=[];
  var title=str(state.title);
  if(title.length>TITLE_LIMIT)errors.push('Chart title is over its '+TITLE_LIMIT+' character limit ('+title.length+' characters) — shorten it so nothing clips.');
  if(PAPERS.indexOf(state.paper)<0)errors.push('Choose US Letter or A4 paper.');
  PERSONS.forEach(function(p){
    var e=entry(state,p.id);
    if(e.name.length>NAME_LIMIT)errors.push(p.label+' name is over its '+NAME_LIMIT+' character limit ('+e.name.length+' characters) — shorten it so it fits the box.');
    if(e.years.length>YEARS_LIMIT)errors.push(p.label+' years are over its '+YEARS_LIMIT+' character limit ('+e.years.length+' characters) — shorten them so they fit the box.');
  });
  return {ok:errors.length===0,errors:errors};
}
function layout(state){
  state=state||{};
  var boxes=PERSONS.map(function(p){
    var e=entry(state,p.id);
    var cy=centerYPct(p);
    return {
      id:p.id,label:p.label,short:p.short,generation:p.gen,within:p.within,
      name:e.name,years:e.years,
      displayName:e.name.trim()?e.name:p.label,
      empty:!e.name.trim(),
      xPct:GEN_X[p.gen],wPct:GEN_W[p.gen],
      centerXPct:GEN_X[p.gen]+GEN_W[p.gen]/2,
      centerYPct:cy,
      topPct:+(cy-BOX_H_PCT/2).toFixed(3),hPct:BOX_H_PCT,
      parents:PARENTS[p.id]?PARENTS[p.id].slice():[]
    };
  });
  function byId(id){return boxes[id];}
  var connectors=[];
  Object.keys(PARENTS).forEach(function(childKey){
    var child=byId(Number(childKey));
    PARENTS[childKey].forEach(function(pid){
      var par=byId(pid);
      var x1=child.xPct+child.wPct, y1=child.centerYPct;
      var x2=par.xPct, y2=par.centerYPct;
      var xm=+(((x1+x2)/2)).toFixed(3);
      connectors.push({fromId:child.id,toId:par.id,points:[[x1,y1],[xm,y1],[xm,y2],[x2,y2]]});
    });
  });
  return {title:str(state.title),paper:state.paper,boxes:boxes,connectors:connectors};
}
window.PedigreeLib={PAPERS:PAPERS,NAME_LIMIT:NAME_LIMIT,YEARS_LIMIT:YEARS_LIMIT,TITLE_LIMIT:TITLE_LIMIT,PERSONS:PERSONS,PARENTS:PARENTS,SAMPLE:SAMPLE,entry:entry,validate:validate,layout:layout,personById:personById};

function $(id){return document.getElementById(id);}
function buildControls(){
  var host=$('personControls');
  host.textContent='';
  var headings=['You and your parents','Grandparents','Great-grandparents'];
  var groups=[[0,1,2],[3,4,5,6],[7,8,9,10,11,12,13,14]];
  groups.forEach(function(ids,gi){
    var h=document.createElement('h2');h.className='group-heading';h.textContent=headings[gi];host.appendChild(h);
    var grid=document.createElement('div');grid.className='person-grid';grid.id='group'+(gi+1);
    ids.forEach(function(id){
      var p=personById(id);
      var wrap=document.createElement('div');wrap.className='person-field';wrap.setAttribute('data-person',String(id));
      var nameLabel=document.createElement('label');
      nameLabel.textContent=p.label+' — name';
      var nameInput=document.createElement('input');
      nameInput.type='text';nameInput.id='name'+id;nameInput.placeholder=p.label;nameInput.maxLength=NAME_LIMIT;
      nameLabel.appendChild(nameInput);wrap.appendChild(nameLabel);
      var yearsLabel=document.createElement('label');
      yearsLabel.textContent=p.label+' — years (optional)';
      var yearsInput=document.createElement('input');
      yearsInput.type='text';yearsInput.id='years'+id;yearsInput.placeholder='e.g. 1962–2020';yearsInput.maxLength=YEARS_LIMIT;
      yearsLabel.appendChild(yearsInput);wrap.appendChild(yearsLabel);
      grid.appendChild(wrap);
    });
    host.appendChild(grid);
  });
}
function readState(){
  var people=[];
  PERSONS.forEach(function(p){people.push({name:$('name'+p.id).value,years:$('years'+p.id).value});});
  return {title:$('title').value,paper:$('paper').value,people:people};
}
function applyState(s){
  $('title').value=str(s.title);$('paper').value=s.paper||'Letter';
  PERSONS.forEach(function(p){var e=entry(s,p.id);$('name'+p.id).value=e.name;$('years'+p.id).value=e.years;});
}
function boxEl(box){
  var el=document.createElement('div');
  el.className='ped-box gen'+box.generation+(box.empty?' is-empty':'');
  el.setAttribute('data-person',String(box.id));
  el.setAttribute('data-empty',box.empty?'true':'false');
  el.style.left=box.xPct+'%';el.style.top=box.topPct+'%';el.style.width=box.wPct+'%';el.style.height=box.hPct+'%';
  var kick=document.createElement('div');kick.className='ped-kicker';kick.textContent=box.short;el.appendChild(kick);
  var nm=document.createElement('div');nm.className='ped-name';nm.textContent=box.displayName;el.appendChild(nm);
  if(box.years.trim()){
    var yr=document.createElement('div');yr.className='ped-years';yr.textContent=box.years;el.appendChild(yr);
  }
  return el;
}
function render(){
  var state=readState();
  var lay=layout(state);
  var preview=$('preview');preview.textContent='';
  var wrap=document.createElement('div');wrap.className='sheet-wrap';
  var sheet=document.createElement('div');
  sheet.className='sheet paper-'+String(state.paper).toLowerCase();
  sheet.setAttribute('data-paper',state.paper);
  if(lay.title.trim()){
    var t=document.createElement('div');t.className='chart-title';t.textContent=lay.title;sheet.appendChild(t);
  }
  var chart=document.createElement('div');chart.className='chart';
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','connectors');svg.setAttribute('viewBox','0 0 1000 680');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  lay.connectors.forEach(function(c){
    var pl=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    pl.setAttribute('points',c.points.map(function(pt){return (pt[0]*10).toFixed(1)+','+(pt[1]*6.8).toFixed(1);}).join(' '));
    pl.setAttribute('fill','none');pl.setAttribute('stroke','#5a6b7a');pl.setAttribute('stroke-width','2.4');pl.setAttribute('vector-effect','non-scaling-stroke');
    pl.setAttribute('data-from',String(c.fromId));pl.setAttribute('data-to',String(c.toId));
    svg.appendChild(pl);
  });
  chart.appendChild(svg);
  lay.boxes.forEach(function(b){chart.appendChild(boxEl(b));});
  sheet.appendChild(chart);
  wrap.appendChild(sheet);preview.appendChild(wrap);
  $('pageRule').textContent='@page { size: '+state.paper+' landscape; margin: 10mm; }';
  var v=validate(state);
  var status=$('status');
  if(v.ok){status.textContent='Ready to print. One landscape page on '+state.paper+': live preview and print match.';status.className='ok';}
  else{status.textContent=v.errors.join(' ');status.className='err';}
  $('printBtn').disabled=!v.ok;
}
buildControls();
document.querySelectorAll('#controls input,#controls select').forEach(function(el){
  el.addEventListener('input',render);el.addEventListener('change',render);
});
$('sampleBtn').addEventListener('click',function(){applyState(SAMPLE);render();});
$('clearBtn').addEventListener('click',function(){
  var people=PERSONS.map(function(){return {name:'',years:''};});
  applyState({title:'',paper:$('paper').value,people:people});render();
});
$('printBtn').addEventListener('click',function(){window.print();});
applyState(SAMPLE);
render();
})();
