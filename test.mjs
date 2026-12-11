import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {comparePair,floorBound} from "./bounds.mjs";
const data=JSON.parse(await readFile(new URL("results.json",import.meta.url),"utf8"));
const cert=data.two_electron_certificate;
test("printed reference reproduces two independent recorded bounds",()=>{
  const r=comparePair(cert.printed_p,.1,cert);
  assert.ok(Math.abs(r.minimumWeight-cert.min_excited_weight)<1e-15);
  assert.ok(Math.abs(r.minimumEnergy-cert.min_energy_above_ground_in_t)<1e-14);
  assert.equal(floorBound(r.minimumEnergy,5),"0.18147");
  assert.equal(r.energyConsistent,false); assert.equal(comparePair(cert.printed_p,.182,cert).energyConsistent,true);
});
test("lower edge of five-place rounding matches separate reference",()=>{
  const r=comparePair(cert.rounded_low_p,.181,cert);
  assert.ok(Math.abs(r.minimumEnergy-cert.rounded_low_min_energy_t)<1e-14);
  assert.equal(floorBound(r.minimumWeight*100,4),"2.5425");
});
test("zero, chart limits, unavailable inputs and unexpected normalization",()=>{
  assert.equal(comparePair(0,0,cert).energyConsistent,true);
  assert.equal(comparePair(.005,.36,cert).energyConsistent,true);
  for(const p of [NaN,-1,.00501,Infinity]) assert.throws(()=>comparePair(p,0,cert),RangeError);
  assert.throws(()=>comparePair(0,.361,cert),RangeError);
  assert.throws(()=>comparePair(.002,0,{...cert,lambda_exact:"1/18"}));
});
test("sector sign, independent solvers and even-sector chord agree",()=>{
  assert.ok(data.three_electron.pairing < 0);
  const chord=data.three_electron.ground_energy_t-(data.four_electron_energy_t+data.numerical_two_electron_crosscheck.E)/2;
  assert.ok(Math.abs(chord-data.odd_above_even_chord_t)<1e-12);
  for (const run of Object.values(data.three_electron.real_space_repeats)) {
    assert.ok(Math.abs(run.pairing-data.three_electron.pairing)<1e-12);
  }
});
