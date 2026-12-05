import {CONFIG as C} from './config.js';
import {siteById} from './sector.js';
import {stepShip} from './ship.js';
import {scan,updateSurvey,finish} from './survey.js';

// Showcase scenes advance the same controls, motion, scans and survey rules as a live run.
function tick(state,controls,dt=.05){stepShip(state.ship,controls,dt,state);updateSurvey(state,dt,controls);state.elapsed+=dt;state.timeLeft=Math.max(0,C.MISSION-state.elapsed);if(state.timeLeft===0)finish(state,'timeout')}
function steerTo(state,target,survey=false){for(let i=0;i<7000&&!state.ended&&(!survey||!target.surveyed);i++){const dx=target.x-state.ship.x,dy=target.y-state.ship.y,d=Math.hypot(dx,dy),aim=Math.atan2(dy,dx),err=Math.atan2(Math.sin(aim-state.ship.a),Math.cos(aim-state.ship.a)),speed=Math.hypot(state.ship.vx,state.ship.vy);const controls={turn:Math.abs(err)>.07?Math.sign(err):0,thrust:Math.abs(err)<.55&&speed<32&&d>target.r+42,brake:speed>36||(d<target.r+95&&speed>9),survey:survey&&d<target.r+54&&speed<40,refuel:false};tick(state,controls);if(survey&&d<C.SCAN_RANGE&&state.scanCooldown<=0)scan(state);if(!survey&&d<target.r+(target.kind==='station'?42:90)&&speed<4)break}}
function survey(state,id){steerTo(state,siteById(state.sector,id),true)}
export function applyShot(state,name){if(!name)return;if(name==='start'){for(const s of state.sector.sites)if(!s.hidden)s.discovered=true;return}state.mode='play';
if(name==='play'){survey(state,'thale');survey(state,'voss');const cinder=siteById(state.sector,'cinder');steerTo(state,cinder,false);state.ship.burning=true;state.ship.fuel=55;state.pulse={x:state.ship.x,y:state.ship.y,r:170,max:C.SCAN_RANGE,life:.48};state.scanShow=.45;state.elapsed=220;state.timeLeft=140}
if(name==='scan'){survey(state,'thale');survey(state,'kargath');survey(state,'derelict');const scanPoint={x:1330,y:500,r:20};steerTo(state,scanPoint,false);scan(state);state.ship.burning=true;state.pulse={x:state.ship.x,y:state.ship.y,r:255,max:C.SCAN_RANGE,life:.85};state.scanShow=1.5;state.toast='DISCOVERY — Ember Gate revealed';state.toastUntil=state.elapsed+8;state.discovery=state.toast;state.discoveryFlash=1}
if(name==='end'){for(const id of ['cinder','thale','voss','kargath','mire'])survey(state,id);steerTo(state,siteById(state.sector,'relay-b'),false);for(let i=0;i<120&&!state.ended;i++)tick(state,{refuel:true});survey(state,'halcyon');survey(state,'haven');if(!state.ended)finish(state,'victory')}
}
