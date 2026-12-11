import assert from 'node:assert/strict';
import {newPackingUI,packingAction,packingKey,parsePacking,renderPacking,ordinaryTasks,bagNames,bagLabel,bagNameKey,packingTasks} from './packing.js';
const t=(id,person,category,title,status='todo')=>({id,category:packingKey(person,category),title,status});
const tasks=[t('a','Dad','Clothing','Socks'),t('b','Mum','Clothing','Socks','done'),t('c','B','Clothing','Socks'),t('d','Shared','Other','Adapters'),{id:'x',category:'Flights'}];
assert.deepEqual(parsePacking('Packing: Dad | Clothing'),{person:'Dad',category:'Clothing',bag:'unassigned'});
assert.deepEqual(parsePacking('Packing: Other'),{person:'Shared',category:'Other',bag:'unassigned'});
assert.equal(ordinaryTasks(tasks).length,1);
const ui=newPackingUI();
let h=renderPacking(tasks,{ui,canEdit:true});assert.match(h,/1 \/ 4/);assert.doesNotMatch(h,/data-task-check=/);
packingAction(ui,'packing-expand',{},tasks);h=renderPacking(tasks,{ui,canEdit:true});assert.match(h,/data-task-check="a"/);assert.match(h,/data-task-check="b"[^>]*checked/);
packingAction(ui,'packing-person',{dataset:{person:'Dad'}},tasks);packingAction(ui,'packing-expand',{},tasks);
h=renderPacking(tasks,{ui,canEdit:true});assert.match(h,/data-task-check="a"/);assert.doesNotMatch(h,/data-task-check="b"/);
packingAction(ui,'packing-collapse',{},tasks);assert.doesNotMatch(renderPacking(tasks,{ui,canEdit:true}),/data-task-check=/);
ui.query='socks';ui.expanded=null;assert.match(renderPacking(tasks,{ui}),/disabled/);
console.log('packing tests passed');

const matrixUI=newPackingUI();packingAction(matrixUI,'packing-expand',{},tasks);
h=renderPacking(tasks,{ui:matrixUI,canEdit:true});
assert.match(h,/<table class="pack-table"/);assert.match(h,/>Dad<\/th>/);assert.match(h,/>Mum<\/th>/);assert.equal((h.match(/>Socks<\/th>/g)||[]).length,1);
assert.match(h,/data-task-check="a"/);assert.match(h,/data-task-check="b"[^>]*checked/);
packingAction(matrixUI,'packing-edit-mode',{},tasks);h=renderPacking(tasks,{ui:matrixUI,canEdit:true});assert.match(h,/data-action="edit-task" data-id="a"/);assert.doesNotMatch(h,/data-task-check=/);
packingAction(matrixUI,'packing-edit-mode',{},tasks);matrixUI.hidePacked=true;h=renderPacking(tasks,{ui:matrixUI,canEdit:true});assert.doesNotMatch(h,/data-task-check="b"/);assert.match(h,/>Mum<\/th>/);

const bagTasks=[{...t('x1','Dad','Clothing','Socks'),category:packingKey('Dad','Clothing','dad-cabin')},{...t('x2','Mum','Electronics','Phone','done'),category:packingKey('Mum','Electronics','mum-backpack')},{...t('x3','Dad','Heathrow overnight','Pyjamas'),category:packingKey('Dad','Heathrow overnight','overnight')}];
assert.deepEqual(parsePacking(bagTasks[0].category),{person:'Dad',category:'Clothing',bag:'dad-cabin'});
const bagUI=newPackingUI();h=renderPacking(bagTasks,{ui:bagUI,canEdit:true});
assert.match(h,/By bag/);assert.match(h,/Heathrow overnight bag/);assert.match(h,/1 \/ 2/);assert.doesNotMatch(h,/data-task-check=/);
packingAction(bagUI,'packing-expand',{},bagTasks);h=renderPacking(bagTasks,{ui:bagUI,canEdit:true});assert.match(h,/data-task-check="x1"/);assert.match(h,/data-task-check="x2"[^>]*checked/);assert.match(h,/data-task-check="x3"/);
packingAction(bagUI,'packing-person',{dataset:{person:'Dad'}},bagTasks);packingAction(bagUI,'packing-expand',{},bagTasks);h=renderPacking(bagTasks,{ui:bagUI,canEdit:true});assert.doesNotMatch(h,/data-task-check="x2"/);assert.match(h,/data-task-check="x1"/);
packingAction(bagUI,'packing-mode',{dataset:{mode:'people'}},bagTasks);packingAction(bagUI,'packing-expand',{},bagTasks);h=renderPacking(bagTasks,{ui:bagUI,canEdit:true});assert.match(h,/data-task-check="x1"/);assert.match(h,/data-task-check="x3"/);

const withDeparture=[...bagTasks,{...t('x4','Shared','Last-minute','Leave bag in car'),category:packingKey('Shared','Last-minute','departure')}];
const depUI=newPackingUI();h=renderPacking(withDeparture,{ui:depUI,canEdit:true});assert.match(h,/Departure checks/);assert.match(h,/1 \/ 2/);
depUI.query='Leave bag';packingAction(depUI,'packing-expand',{},withDeparture);h=renderPacking(withDeparture,{ui:depUI,canEdit:true});assert.match(h,/data-task-check="x4"/);

const renamed=[...bagTasks,{id:'cfg',category:bagNameKey('dad-cabin'),title:'Blue duffel',status:'done'}];
assert.equal(bagLabel('dad-cabin',bagNames(renamed)),'Blue duffel');assert.equal(packingTasks(renamed).length,3);assert.equal(ordinaryTasks(renamed).length,0);
const renameUI=newPackingUI();h=renderPacking(renamed,{ui:renameUI,canEdit:true});assert.match(h,/Blue duffel/);assert.match(h,/Options/);assert.doesNotMatch(h,/Rename bags/);packingAction(renameUI,'packing-tools',{},renamed);h=renderPacking(renamed,{ui:renameUI,canEdit:true});assert.match(h,/Rename bags/);assert.match(h,/1 \/ 2/);
renameUI.query='Blue duffel';h=renderPacking(renamed,{ui:renameUI,canEdit:true});assert.match(h,/data-task-check="x1"/);assert.doesNotMatch(h,/data-task-check="x2"/);
h=renderPacking(renamed,{ui:newPackingUI(),publicView:true});assert.match(h,/Blue duffel/);assert.doesNotMatch(h,/data-action="rename-bag"/);
const unsafe=[...bagTasks,{id:'cfg',category:bagNameKey('dad-cabin'),title:'<script>test</script>',status:'done'}];assert.doesNotMatch(renderPacking(unsafe,{ui:newPackingUI()}),/<script>/);

const compactUI=newPackingUI();h=renderPacking(renamed,{ui:compactUI,canEdit:true});assert.match(h,/pack-summary/);assert.match(h,/pack-toolbar/);assert.doesNotMatch(h,/id="packing-search"/);assert.doesNotMatch(h,/pack-chips/);assert.doesNotMatch(h,/data-action="packing-expand"/);assert.match(h,/Blue duffel/);
packingAction(compactUI,'packing-tools',{},renamed);h=renderPacking(renamed,{ui:compactUI,canEdit:true});assert.match(h,/id="packing-search"/);assert.match(h,/pack-chips/);assert.match(h,/data-action="packing-expand"/);
packingAction(compactUI,'packing-person',{dataset:{person:'Dad'}},renamed);packingAction(compactUI,'packing-tools',{},renamed);h=renderPacking(renamed,{ui:compactUI,canEdit:true});assert.match(h,/pack-filter-summary/);assert.doesNotMatch(h,/pack-chips/);packingAction(compactUI,'packing-clear-filters',{},renamed);assert.equal(compactUI.person,'all');
packingAction(compactUI,'packing-edit-mode',{},renamed);h=renderPacking(renamed,{ui:compactUI,canEdit:true});assert.match(h,/pack-edit-banner/);

// Main-toolbar filter: both views, counts unchanged, no task mutation.
for(const mode of ['bags','people']){
 const sample=structuredClone(withDeparture),before=JSON.stringify(sample),filterUI=newPackingUI();filterUI.mode=mode;
 packingAction(filterUI,'packing-expand',{},sample);
 let html=renderPacking(sample,{ui:filterUI,canEdit:true});
 assert.match(html,/data-action="packing-filter" aria-pressed="false">Hide packed/);
 assert.match(html,/data-task-check="x2"[^>]*checked/);
 packingAction(filterUI,'packing-filter',{},sample);html=renderPacking(sample,{ui:filterUI,canEdit:true});
 assert.match(html,/data-action="packing-filter" aria-pressed="true">Hide packed/);
 assert.doesNotMatch(html,/data-task-check="x2"/);assert.match(html,/data-task-check="x1"/);assert.match(html,/1 \/ 2/);
 packingAction(filterUI,'packing-filter',{},sample);html=renderPacking(sample,{ui:filterUI,canEdit:true});
 assert.match(html,/data-task-check="x2"[^>]*checked/);assert.equal(JSON.stringify(sample),before);
}

const visualUI=newPackingUI();visualUI.hidePacked=true;packingAction(visualUI,'packing-expand',{},bagTasks);
const beforeVisual=JSON.stringify(bagTasks);
let visual=renderPacking(bagTasks,{ui:visualUI,canEdit:true});
assert.match(visual,/data-pack-group="dad"/);assert.match(visual,/>1 left</);
assert.match(visual,/pack-inline-category">Clothing/);assert.doesNotMatch(visual,/pack-bag-subhead/);
assert.match(visual,/<details class="pack-bag-info">/);assert.doesNotMatch(visual,/data-action="rename-bag"/);
packingAction(visualUI,'packing-tools',{},bagTasks);visual=renderPacking(bagTasks,{ui:visualUI,canEdit:true});
assert.match(visual,/data-action="rename-bag" data-bag="dad-cabin"/);assert.match(visual,/data-action="new-packing"[^>]*data-bag="dad-cabin"/);
packingAction(visualUI,'packing-filter',{},bagTasks);packingAction(visualUI,'packing-expand',{},bagTasks);
visual=renderPacking(bagTasks,{ui:visualUI,canEdit:true});
assert.match(visual,/pack-bag-subhead/);assert.match(visual,/data-task-check="x2"[^>]*checked/);
assert.equal(JSON.stringify(bagTasks),beforeVisual);
