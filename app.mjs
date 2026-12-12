import {comparePair, displayEnergy, floorBound} from "./bounds.mjs";
const byId = id => document.getElementById(id);
const ns = "http://www.w3.org/2000/svg";
function draw(parent, name, attrs, content) {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (content !== undefined) node.textContent = content;
  parent.appendChild(node);
  return node;
}
function drawLattice() {
  const svg = byId("lattice");
  const x = i => 35 + i * 29, y = i => 13 + i * 21;
  for (let i=0;i<6;i++) {
    draw(svg,"line",{x1:x(0),y1:y(i),x2:x(5),y2:y(i),stroke:"#779a88"});
    draw(svg,"line",{x1:x(i),y1:y(0),x2:x(i),y2:y(5),stroke:"#779a88"});
  }
  draw(svg,"path",{d:`M ${x(1)} ${y(1)} H ${x(4)} V ${y(4)}`,fill:"none",stroke:"#edb66c","stroke-width":3});
  for (let row=0;row<6;row++) for (let col=0;col<6;col++) {
    const marked=(row===1&&col===1)||(row===4&&col===4);
    draw(svg,"circle",{cx:x(col),cy:y(row),r:marked?5.5:2.2,fill:marked?"#ffd192":"#b1ccba"});
  }
}
function preparePlot(alpha) {
  const svg=byId("plot"), x=v=>52+460*v/0.005, y=v=>204-176*v/0.36;
  const boundary=0.005/alpha;
  draw(svg,"polygon",{points:`${x(0)},${y(0)} ${x(.005)},${y(boundary)} ${x(.005)},${y(0)}`,fill:"#eadfd0"});
  for (const v of [0,.1,.2,.3]) {
    draw(svg,"line",{x1:x(0),y1:y(v),x2:x(.005),y2:y(v),stroke:"#b8cabf","stroke-dasharray":"3 5"});
    draw(svg,"text",{x:x(0)-8,y:y(v)+4,"text-anchor":"end",class:"plot-text"},v.toFixed(1));
  }
  for (const v of [0,.001,.002,.003,.004,.005]) {
    draw(svg,"text",{x:x(v),y:222,"text-anchor":"middle",class:"plot-text"},v===0?"0":v.toFixed(3));
  }
  draw(svg,"path",{d:`M ${x(0)},${y(.36)} V ${y(0)} H ${x(.005)}`,fill:"none",stroke:"#5c7469"});
  draw(svg,"path",{d:`M ${x(0)},${y(0)} L ${x(.005)},${y(boundary)}`,fill:"none",stroke:"#00665c","stroke-width":3});
  draw(svg,"text",{x:282,y:244,"text-anchor":"middle",class:"plot-axis"},"Pair correlation P");
  const gap=draw(svg,"line",{stroke:"#67452b","stroke-dasharray":"4 4","stroke-width":2});
  const point=draw(svg,"circle",{r:6.5,stroke:"#243c36","stroke-width":2,fill:"#f5bb68"});
  return (p,energy,min)=>{
    gap.setAttribute("x1",x(p)); gap.setAttribute("x2",x(p));
    gap.setAttribute("y1",y(energy)); gap.setAttribute("y2",y(min));
    point.setAttribute("cx",x(p)); point.setAttribute("cy",y(energy));
  };
}
async function init() {
  drawLattice();
  const response=await fetch("./results.json");
  if(!response.ok) throw new Error("Could not load the model certificate.");
  const data=await response.json();
  const cert=data.two_electron_certificate, plot=preparePlot(cert.generalized_upper);
  const correlation=byId("correlation"), energy=byId("energy");
  function update() {
    const p=Number(correlation.value), e=Number(energy.value);
    const result=comparePair(p,e,cert);
    byId("corr-out").textContent=p.toFixed(6);
    byId("energy-out").textContent=e.toFixed(3)+" t";
    const display=displayEnergy(result);
    byId("minimum").textContent=display.minimum+" t";
    byId("weight").textContent=floorBound(result.minimumWeight*100,4).replace(/0$/,"")+"%";
    const status=byId("status"); status.parentElement.classList.toggle("pass",result.energyConsistent);
    status.textContent=result.energyConsistent?"Passes this necessary energy test":"Trial energy is too low";
    byId("reason").textContent=result.energyConsistent
      ?"The energy leaves room for this signal. Other constraints still apply."
      :`The chosen pair falls below the bound by approximately ${display.gap} t.`;
    byId("plot-desc").textContent=`At P = ${p.toFixed(6)}, trial excess energy ${e.toFixed(3)} t. ${status.textContent}.`;
    plot(p,e,result.minimumEnergy);
  }
  correlation.value=cert.printed_p;
  byId("printed").addEventListener("click",()=>{correlation.value=cert.printed_p;update();});
  byId("rounded").addEventListener("click",()=>{correlation.value=cert.rounded_low_p;update();});
  for(const input of [correlation,energy]) input.addEventListener("input",update);
  update();
  const sectors=[
    ["2",data.numerical_two_electron_crosscheck.E.toFixed(6),"0 (symmetry)"],
    ["3",data.three_electron.ground_energy_t.toFixed(6),data.three_electron.pairing.toFixed(9)],
    ["4",data.four_electron_energy_t.toFixed(6),"Not evaluated"]
  ];
  for (const entries of sectors) {
    const row=byId("rows").insertRow();
    for(const entry of entries) row.insertCell().textContent=entry;
  }
  byId("chord").textContent=data.odd_above_even_chord_t.toFixed(6)+" t";
}
init().catch(()=>{byId("status").textContent="The result file could not be loaded.";byId("reason").textContent="Serve this folder over HTTP or open the published notebook.";});
