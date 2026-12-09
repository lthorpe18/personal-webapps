import assert from 'node:assert/strict';
import {renderHome,renderDirectory,renderNavigation,routeFor,activeDestination} from './navigation.js';
const trip={title:'Japan',destination:'Japan',start_date:'2026-12-12',end_date:'2026-12-30'},data={tasks:[],trip_reminders:[],decisions:[]};
const html=renderHome(trip,data,{today:'2026-12-09'});
for(const key of ['plan','packing','wallet','tasks','costs','explore','saved','decisions','settings'])assert.match(html,new RegExp('data-destination="'+key+'"'));
assert.match(html,/3 days until departure/);
assert.equal(routeFor('packing').moreTab,'packing');assert.equal(routeFor('packing',true).tab,'packing');assert.equal(activeDestination('more','packing'),'packing');
assert.doesNotMatch(renderHome(trip,data,{today:'2026-12-09',publicView:true}),/data-destination="costs"/);assert.doesNotMatch(renderDirectory(data,{publicView:true}),/data-destination="settings"/);assert.equal((renderNavigation('home').match(/data-destination=/g)||[]).length,5);
