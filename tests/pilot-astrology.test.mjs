import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildAstrologyReading,localBirthInstants,getLunarAspects,AstrologyError,formatZodiacDegree} from '../src/lib/pilot-astrology.ts';
const now=new Date('2024-04-15T05:30:00Z');
test('DST gaps and folds are explicit, not guessed',()=>{
  assert.equal(localBirthInstants('2024-03-31','02:30','Europe/Madrid').length,0);
  assert.deepEqual(localBirthInstants('2024-10-27','02:30','Europe/Madrid').map(x=>x.toISOString()),['2024-10-27T00:30:00.000Z','2024-10-27T01:30:00.000Z']);
  assert.throws(()=>buildAstrologyReading({date:'2023-10-29',time:'02:30',zone:'Europe/Madrid'},'general',now),e=>e instanceof AstrologyError&&e.code==='fold');
  assert.throws(()=>buildAstrologyReading({date:'2024-03-31',time:'02:30',zone:'Europe/Madrid'},'general',now),e=>e.code==='gap');
});
test('known new moon and solar eclipse April 8 2024',()=>{
  const reading=buildAstrologyReading({date:'2024-04-08',time:'20:25',zone:'Europe/Madrid'},'work',now);
  assert.equal(reading.birthInstant,'2024-04-08T18:25:00.000Z');
  assert.equal(reading.natal.length,7);
  assert.equal(reading.natal[0].sign,'Aries');
  assert.equal(reading.natal[1].sign,'Aries');
  assert.ok(Math.abs(reading.natal[1].longitude-19.4)<0.2);
  assert.equal(reading.currentMoon.sign,'Cáncer');
  assert.ok(reading.aspects.some(a=>a.name==='Cuadratura'&&a.target==='Sol'));
  assert.match(reading.question,/proyecto/);
  assert.match(reading.action,/prioridad/);
  assert.equal(formatZodiacDegree(reading.natal[0]).includes('°'),true);
});
test('unknown birth hour yields approximate signs and no precise aspects',()=>{
  const reading=buildAstrologyReading({date:'2024-04-08',time:'',zone:'Europe/Madrid'},'relationships',now);
  assert.equal(reading.birthInstant,null);assert.equal(reading.exactTime,false);
  assert.equal(reading.natal[0].sign,'Aries');
  assert.ok(reading.natal.every(p=>p.longitude===null&&p.degrees===null&&p.possibleSigns.length>0));
  assert.deepEqual(reading.aspects,[]);
  assert.match(reading.symbolic,/Sin hora/);
  assert.match(reading.question,/otra persona/);
  assert.ok(reading.caveats.some(c=>c.includes('Ascendente')));
});
test('date, future and zone validation',()=>{
  for(const [date,time,zone] of [['2024-02-31','12:00','UTC'],['2024-05-01','10:00','UTC'],['1910-01-01','02:00','Bad/Zone']])
    assert.throws(()=>buildAstrologyReading({date,time,zone},'general',now),AstrologyError);
});
test('aspect wrap-around and no out-of-orb relationships',()=>{
  const p={name:'Sol',id:'sun',symbol:'☉',longitude:359,sign:'Piscis',glyph:'♓',degrees:29,possibleSigns:['Piscis']};
  assert.equal(getLunarAspects(1,[p])[0].orb,2);
  assert.equal(getLunarAspects(1,[p])[0].name,'Conjunción');
  assert.equal(getLunarAspects(14,[p]).length,0);
});
