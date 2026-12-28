import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LOCAL_MODEL_F16,LOCAL_MODEL_F32,localMessages,localSafety} from '../src/lib/reflejo-local.ts';
import {prebuiltAppConfig} from '@mlc-ai/web-llm';
test('Local model variants exist in the exact dependency catalog',()=>{
  const models=prebuiltAppConfig.model_list.map(m=>m.model_id);
  assert.ok(models.includes(LOCAL_MODEL_F16));assert.ok(models.includes(LOCAL_MODEL_F32));
});
test('local prompt keeps calculation and deliberately selected memories distinct',()=>{
  const moon={phase:'Luna Nueva',sign:'Aries',illumination:0,signThemes:['inicio'],astronomy:{source:'Astronomy Engine',localDate:'2026-12-28'}};
  const notes=[{date:'2026-12-27',text:'Ficción: quería dibujar'}];
  const msg=localMessages('¿Qué puedo explorar?','astrology',moon,[{role:'user',content:'Ficción previa'}],notes);
  const ctx=JSON.parse(msg[1].content);assert.equal(ctx.datosLunaCalculados.signoLunar,'Aries');assert.deepEqual(ctx.reflexionesSeleccionadas,notes);
  assert.match(msg[0].content,/no inventes carta natal/i);
  assert.equal(JSON.parse(localMessages('hola','mindfulness',moon,[],[])[1].content).datosLunaCalculados,null);
});
test('local safety offers support rather than attempting diagnosis or mind reading',()=>{
  assert.match(localSafety('No quiero vivir'),/emergencias/);
  assert.match(localSafety('Qué siente Ana por mí'),/No puedo saber/);
  assert.equal(localSafety('Quiero explorar un proyecto creativo'),null);
});
