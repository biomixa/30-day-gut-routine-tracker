(function(){
'use strict';
var $=function(id){return document.getElementById(id)},K='bmx-gut-tracker-v1',st;
try{st=JSON.parse(localStorage.getItem(K))}catch(e){}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
if(!st||!st.days){var t=new Date();st={what:'',start:iso(t),days:[]};for(var i=0;i<30;i++)st.days.push({t:false,s:'',g:'',n:''})}
function save(){try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}
var css=document.createElement('link');css.rel='stylesheet';css.href='extra.css';document.head.appendChild(css);
$('what').value=st.what;$('start').value=st.start;
var opt=function(v){var h='<option value="">–</option>';for(var i=1;i<=5;i++)h+='<option'+(String(i)===String(v)?' selected':'')+'>'+i+'</option>';return h};
function dayDate(i){var d=new Date(st.start+'T00:00:00');d.setDate(d.getDate()+i);return d}
function render(blank){
  var tb=$('log').tBodies[0],h='',td=iso(new Date());
  st.days.forEach(function(r,i){var d=dayDate(i),x=blank?{t:false,s:'',g:'',n:''}:r;
    h+='<tr data-i="'+i+'"'+(iso(d)===td?' class="today"':'')+'><td class="d">Day '+(i+1)+'<small>'+d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+'</small></td>'+
    '<td><input type="checkbox" data-f="t" aria-label="Day '+(i+1)+' taken"'+(x.t?' checked':'')+'></td>'+
    '<td><select data-f="s" aria-label="Day '+(i+1)+' sleep">'+opt(x.s)+'</select></td>'+
    '<td><select data-f="g" aria-label="Day '+(i+1)+' digestion">'+opt(x.g)+'</select></td>'+
    '<td><input type="text" data-f="n" maxlength="140" aria-label="Day '+(i+1)+' notes" value="'+(x.n||'').replace(/"/g,'&quot;')+'"></td></tr>'});
  tb.innerHTML=h;
  var pt=$('p-title');pt.textContent='30-day log'+(st.what?': '+st.what:'');pt.hidden=false;
}
function avg(a){a=a.filter(function(v){return v!==''}).map(Number);return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
function summary(){
  var n=st.days.filter(function(r){return r.t}).length,streak=0,best=0;
  st.days.forEach(function(r){streak=r.t?streak+1:0;best=Math.max(best,streak)});
  $('s-big').textContent=n+' of 30 days';
  var w1=st.days.slice(0,7),w4=st.days.slice(23,30);
  var f=function(v){return v==null?'—':v.toFixed(1)};
  var h='<div><dt>Longest run</dt><dd>'+best+' days</dd></div>'+
    '<div><dt>Sleep, week 1 → week 4</dt><dd>'+f(avg(w1.map(function(r){return r.s})))+' → '+f(avg(w4.map(function(r){return r.s})))+'</dd></div>'+
    '<div><dt>Digestion, week 1 → week 4</dt><dd>'+f(avg(w1.map(function(r){return r.g})))+' → '+f(avg(w4.map(function(r){return r.g})))+'</dd></div>'+
    '<div><dt>Days with notes</dt><dd>'+st.days.filter(function(r){return r.n}).length+'</dd></div>';
  $('s-stats').innerHTML=h;
  $('s-sub').textContent=n===0?'Tick a day once you have taken it.':(n<20?'Keep going. Consistency matters more than timing.':'A full month of notes is a fair first look. Compare weeks, and read your notes for what else changed.');
  $('live').textContent=n+' of 30 days logged';
}
$('log').addEventListener('change',function(e){var tr=e.target.closest('tr'),i=Number(tr.getAttribute('data-i')),k=e.target.getAttribute('data-f');
  st.days[i][k]=k==='t'?e.target.checked:e.target.value;save();summary()});
$('log').addEventListener('input',function(e){if(e.target.getAttribute('data-f')==='n'){var i=Number(e.target.closest('tr').getAttribute('data-i'));st.days[i].n=e.target.value;save()}});
$('what').addEventListener('input',function(){st.what=this.value;save();$('p-title').textContent='30-day log'+(st.what?': '+st.what:'')});
$('start').addEventListener('change',function(){if(this.value){st.start=this.value;save();render()}});
$('b-print').addEventListener('click',function(){window.print()});
$('b-blank').addEventListener('click',function(){render(true);window.print();render()});
$('b-clear').addEventListener('click',function(){if(!confirm('Clear all 30 days? Download a CSV first if you want to keep them.'))return;st.days.forEach(function(r){r.t=false;r.s='';r.g='';r.n=''});save();render();summary()});
$('b-csv').addEventListener('click',function(){
  var q=function(s){return '"'+String(s).replace(/"/g,'""')+'"'};
  var rows=[['day','date','taken','sleep_1_5','digestion_1_5','notes']].concat(st.days.map(function(r,i){return [i+1,iso(dayDate(i)),r.t?'yes':'no',r.s,r.g,r.n]}));
  var b=new Blob([rows.map(function(r){return r.map(q).join(',')}).join('\n')],{type:'text/csv'});
  var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='30-day-log-'+st.start+'.csv';document.body.appendChild(a);a.click();a.remove();
});
render();summary();
})();
