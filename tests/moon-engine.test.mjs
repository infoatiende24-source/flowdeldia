import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {getMoonDataForDate,getTodayMoonData,getWeeklyMoonData,localNoon,validateTimeZone} from '../src/lib/moon-calculator.ts';

test('new moon from the April 8 2024 eclipse, full moon and quarter phases',()=>{
  const newMoon=getMoonDataForDate(new Date('2024-04-08T18:25:00Z'));
  assert.equal(newMoon.phase,'Luna Nueva');
  assert.equal(newMoon.sign,'Aries');
  assert.equal(newMoon.illumination,0);
  assert.ok(newMoon.age<0.1);
  assert.ok(Math.abs(newMoon.astronomy.longitude-19.4)<0.15);
  assert.ok(newMoon.astronomy.lastNewMoon.startsWith('2024-04-08T18:21'));
  const full=getMoonDataForDate(new Date('2024-04-23T23:49:00Z'));
  assert.equal(full.phase,'Luna Llena');
  assert.ok(full.illumination>=99);
  const quarter=getMoonDataForDate(new Date('2024-04-15T19:13:00Z'));
  assert.equal(quarter.phase,'Cuarto Creciente');
  assert.ok(quarter.illumination>=48 && quarter.illumination<=52);
});
test('geocentric sign, phase, age and illumination invariant by hemisphere; visual emoji mirrored',()=>{
  const at=new Date('2024-04-15T19:13:00Z');
  const north=getMoonDataForDate(at,'north','Europe/Madrid');
  const south=getMoonDataForDate(at,'south','America/Argentina/Buenos_Aires');
  for(const key of ['sign','phase','phaseIndex','age','illumination']) assert.equal(north[key],south[key]);
  assert.equal(north.astronomy.longitude,south.astronomy.longitude);
  assert.equal(north.phaseEmoji,'🌓'); assert.equal(south.phaseEmoji,'🌗');
  assert.equal(north.season,'Primavera'); assert.equal(south.season,'Otoño');
  assert.equal(north.symbolic,true);
});
test('zone-sensitive local date, DST-safe noon and week labels',()=>{
  const date=new Date('2024-03-30T23:30:00Z');
  const madrid=getTodayMoonData('north','Europe/Madrid',date);
  const ny=getTodayMoonData('north','America/New_York',date);
  assert.equal(madrid.astronomy.at,ny.astronomy.at);
  assert.equal(madrid.astronomy.localDate,'2024-03-31');
  assert.equal(ny.astronomy.localDate,'2024-03-30');
  assert.equal(localNoon('2024-03-30','Europe/Madrid').toISOString(),'2024-03-30T11:00:00.000Z');
  assert.equal(localNoon('2024-03-31','Europe/Madrid').toISOString(),'2024-03-31T10:00:00.000Z');
  assert.equal(localNoon('2024-10-27','Europe/Madrid').toISOString(),'2024-10-27T11:00:00.000Z');
  const weekly=getWeeklyMoonData('north','Europe/Madrid',new Date('2024-03-30T12:15:00Z'));
  assert.equal(weekly.length,7);
  assert.deepEqual(weekly.map(day=>day.astronomy.localDate),['2024-03-25','2024-03-26','2024-03-27','2024-03-28','2024-03-29','2024-03-30','2024-03-31']);
  assert.equal(weekly[5].isToday,true); assert.equal(weekly[5].astronomy.at,'2024-03-30T12:15:00.000Z');
  assert.equal(weekly[6].astronomy.at,'2024-03-31T10:00:00.000Z');
  const dateLine=getWeeklyMoonData('north','Pacific/Auckland',new Date('2024-04-07T13:00:00Z'));
  assert.equal(dateLine[0].astronomy.localDate,'2024-04-08');
  assert.equal(dateLine[0].isToday,true);
  assert.throws(()=>validateTimeZone('Europa/Made-up'),RangeError);
});

// Next aliases are bundled in production. Map the exact project alias here
// to let the test runner load actual route handlers without external calls.
registerHooks({resolve(specifier,context,next) {
  if(specifier==='@/lib/moon-calculator') return next(new URL('../src/lib/moon-calculator.ts',import.meta.url).href,context);
  if(specifier==='next/server') return next('next/server.js',context);
  return next(specifier,context);
}});
const {POST}=await import('../src/app/api/oracle/route.ts');
const {GET:lunar}=await import('../src/app/api/lunar/route.ts');
const {GET:weekly}=await import('../src/app/api/weekly/route.ts');
const request=(data)=>new Request('http://localhost/api/oracle',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
test('oracle explicitly guided, deterministic, no provider and rejects malformed/long input',async()=>{
  const a=await POST(request({question:'¿Cómo organizar un proyecto?',timeZone:'Europe/Madrid'}));
  assert.equal(a.status,200);
  const result=await a.json();
  assert.equal(result.mode,'guided');
  assert.match(result.disclaimer,/sin IA generativa/);
  assert.match(result.answer,/paso verificable/);
  assert.ok(result.moonData.astronomy.at);
  for(const data of [{question:''},{question:5},{question:'ok',timeZone:'Bad/Zone'},{question:'ok',hemisphere:'east'}]) assert.equal((await POST(request(data))).status,400);
  assert.equal((await POST(request({question:'a'.repeat(1001)}))).status,413);
  const malformed=await POST(new Request('http://localhost/api/oracle',{method:'POST',body:'{'}));
  assert.equal(malformed.status,400);
  const health=await (await POST(request({question:'¿Qué tratamiento necesito para mi dolor?'}))).json();
  assert.match(health.answer,/no puede diagnosticar/);
  const money=await (await POST(request({question:'¿Cuánto dinero ganaré en una inversión?'}))).json();
  assert.match(money.answer,/No puedo determinar beneficios/);
  const relationship=await (await POST(request({question:'¿Qué siente mi pareja por mí?'}))).json();
  assert.match(relationship.answer,/No podemos saber/);
});
test('lunar and weekly routes preserve response shapes and validate user input',async()=>{
  const l=await lunar(new Request('http://localhost/api/lunar?hemisphere=south&timeZone=America%2FLima'));
  assert.equal(l.status,200);
  const payload=await l.json(); assert.equal(payload.hemisphere,'south'); assert.equal(payload.astronomy.timeZone,'America/Lima');
  assert.equal((await lunar(new Request('http://localhost/api/lunar?timeZone=bad'))).status,400);
  const w=await weekly(new Request('http://localhost/api/weekly?timeZone=Europe%2FMadrid'));
  const days=await w.json(); assert.equal(days.length,7); assert.equal(days.filter(d=>d.isToday).length,1);
});

test('professional example styles do not pretend to be the practitioner or a tarot draw', async () => {
  const {POST}=await import('../src/app/api/oracle/route.ts');
  for(const style of ['tarot','mindfulness']){
    const req=new Request('http://localhost/api/oracle',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question:'¿Qué pequeño paso puedo dar?',style,timeZone:'Europe/Madrid'})});
    const result=await POST(req); const data=await result.json();
    assert.equal(result.status,200);assert.equal(data.mode,'guided');
    if(style==='tarot') assert.match(data.answer,/No he seleccionado ni extraído una carta/);
    if(style==='mindfulness') assert.match(data.answer,/pausa/);
  }
});
