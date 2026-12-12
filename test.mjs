import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {comparePair,displayEnergy,floorBound} from "./bounds.mjs";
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
test("the smallest failing slider gap remains visible and the bound is stable when the trial moves",()=>{
  const below=displayEnergy(comparePair(.002885,.185,cert));
  assert.deepEqual(below,{minimum:"0.18500051",gap:"0.00000051"});
  assert.deepEqual(displayEnergy(comparePair(.002885,.186,cert)),{minimum:below.minimum,gap:null});
  assert.deepEqual(displayEnergy(comparePair(.00283,.100,cert)),{minimum:"0.18147",gap:"0.08147"});
});
test("all 361,361 slider decisions agree with the rational certificate and displayed lower bounds",()=>{
  const [num,den]=cert.generalized_upper_exact.split("/").map(BigInt);
  for(let i=0;i<=1000;i++){
    // The controls are P=i/200000 and E=j/1000. Compare integers to avoid roundoff.
    const p=i/200000, left=BigInt(i)*den;
    const shown=displayEnergy(comparePair(p,0,cert)).minimum;
    const places=shown.split(".")[1].length;
    assert.equal(BigInt(shown.replace(".","")),left*10n**BigInt(places)/(200000n*num));
    for(let j=0;j<=360;j++){
      const energy=j/1000, result=comparePair(p,energy,cert);
      const passes=left<=BigInt(j)*200n*num;
      assert.equal(result.energyConsistent,passes);
      assert.equal(energy>=Number(shown),passes);
      if(!passes)assert.ok(Number(displayEnergy(result).gap)>0);
    }
  }
});
test("sector sign, independent solvers and even-sector chord agree",()=>{
  assert.ok(data.three_electron.pairing < 0);
  const chord=data.three_electron.ground_energy_t-(data.four_electron_energy_t+data.numerical_two_electron_crosscheck.E)/2;
  assert.ok(Math.abs(chord-data.odd_above_even_chord_t)<1e-12);
  for (const run of Object.values(data.three_electron.real_space_repeats)) {
    assert.ok(Math.abs(run.pairing-data.three_electron.pairing)<1e-12);
  }
});
