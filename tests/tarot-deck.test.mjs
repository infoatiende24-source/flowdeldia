import { test } from "node:test";
import assert from "node:assert/strict";
import { ARCANA, drawArcana, selectArcano, TAROT_THEMES, themeDetails, positionDetails, reflectionText, integratedReading } from "../src/lib/tarot-deck.ts";

test("78 arcanos completos, distintos y con preguntas propias", () => {
  assert.equal(ARCANA.length, 78);
  assert.deepEqual(ARCANA.map(c => c.id), Array.from({length: 78}, (_,i) => i));
  assert.equal(new Set(ARCANA.map(c => c.name)).size,78);
  assert.equal(new Set(ARCANA.map(c => c.question)).size,78);
  assert.equal(ARCANA[8].name,"La Fuerza");
  assert.equal(ARCANA[11].name,"La Justicia");
});

test("selección aleatoria elige uno, dos o tres arcanos sin repetir y sin mutar el mazo", () => {
  const identity = ARCANA.map(c=>c.id);
  for (let i=0;i<1000;i++) {
    for (const n of [1,2,3]) {
      const cards=drawArcana(n);
      assert.equal(cards.length,n);
      assert.equal(new Set(cards).size,n);
      assert.ok(cards.every(c=>c>=0 && c<78));
    }
  }
  assert.deepEqual(ARCANA.map(c=>c.id),identity);
  assert.deepEqual(drawArcana(3,()=>0),[1,2,3]);
  assert.throws(()=>drawArcana(4));
  assert.throws(()=>drawArcana(1,()=>1));
});

test("elección consciente permite ordenar, quitar y cambiar solo dentro de la cantidad elegida", () => {
  let selected=selectArcano([],17,3);
  selected=selectArcano(selected,2,3);
  selected=selectArcano(selected,7,3);
  assert.deepEqual(selected,[17,2,7]);
  assert.deepEqual(selectArcano(selected,16,3),[17,2,7]);
  assert.deepEqual(selectArcano(selected,2,3),[17,7]);
  assert.deepEqual(selectArcano(selected,99,3),[17,2,7]);
  assert.deepEqual(selectArcano([],5,1),[5]);
  assert.deepEqual(selectArcano([5],5,1),[]);
});

test("la tarjeta para el diario solo incluye la elección, el tema y las posiciones reales de la lectura", () => {
  const input="Quiero explorar una conversación";
  const result=reflectionText([1,8,14],3,"conscious","relationships",input);
  assert.match(result,/Elección consciente/);
  assert.match(result,/Relaciones y comunicación/);
  assert.match(result,/1 · Observar.*El Mago/);
  assert.match(result,/2 · Comprender.*La Fuerza/);
  assert.match(result,/3 · Elegir.*La Templanza/);
  assert.match(result,/Quiero explorar una conversación/);
  assert.doesNotMatch(result,/La Luna/);
  assert.match(reflectionText([0],1,"random","work",""),/Tirada aleatoria de tarot simbólico/);
  assert.equal(TAROT_THEMES.length,5);
  assert.ok(themeDetails("work").action.length>10);
  assert.equal(positionDetails(1,0).label,"Un espejo para hoy");
});

test("lectura integral incluye tendencias, evolución y autocuidado con las cartas exactas",()=>{
  const result=integratedReading([0,44,77],"work");
  assert.match(result.essential,/El Loco/);assert.match(result.essential,/Nueve de Copas/);assert.match(result.essential,/Rey de Oros/);
  assert.match(result.predictive,/simbólicamente/);assert.match(result.predictive,/no una probabilidad ni una certeza/);
  assert.match(result.evolutionary,/Nueve de Copas/);assert.match(result.therapeutic,/sin diagnóstico/);
  assert.ok(integratedReading([77],"relationships").essential.length>20);
  assert.equal(integratedReading([],"general"),null);
  assert.match(positionDetails(2,1).label,/Tendencia posible/);
});
