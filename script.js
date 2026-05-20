// ─────────────────────────────────────────────────────────────
//  FORTIFY HEALTH — Premix Deviation Calculator
//  Core formula reference:
//    Atta flow rate : 2000 kg/hr = 33.33 kg/min
//    Standard premix addition : 200 g/MT = 0.2 g/kg
//    Pure premix needed = attaFlowKgMin × 0.2
//                       = 33.33 × 0.2 = 6.666 g/min
//    At 3:7 ratio → total output = purePremix × (totalParts / premixParts)
//                                = 6.666 × (10/3) = 22.22 g/min ✓
//    Iron = (actualPurePremix / attaFlowKgMin) × 1000   [mg/kg]
//         = (6.666 / 33.33) × 1000 = 0.2 × 1000 = 200 g/MT → 18 mg/kg ✓
// ─────────────────────────────────────────────────────────────

const STANDARD_ADDITION = 200;   // g/MT — fixed
const TARGET_IRON       = 18;    // mg/kg — at perfect calibration
const IRON_GREEN_MIN    = 15.12; // mg/kg — no calibration needed lower bound
const IRON_GREEN_MAX    = 20.88; // mg/kg — no calibration needed upper bound
const IRON_RED_MIN      = 14;    // mg/kg — major calibration lower bound
const IRON_RED_MAX      = 21.25; // mg/kg — major calibration upper bound

function calculate() {
  const attaFlowKgHr = parseFloat(document.getElementById("attaFlow").value);
  const cal          = parseFloat(document.getElementById("calOutput").value);
  const act          = parseFloat(document.getElementById("actOutput").value);
  const ratioP       = parseFloat(document.getElementById("ratioP").value);
  const ratioD       = parseFloat(document.getElementById("ratioD").value);

  if (isNaN(attaFlowKgHr) || attaFlowKgHr <= 0 ||
      isNaN(cal)          || cal <= 0 ||
      isNaN(act)          || act <= 0 ||
      isNaN(ratioP)       || ratioP <= 0 ||
      isNaN(ratioD)       || ratioD <= 0) {
    alert("Please enter valid values in all fields.");
    return;
  }

  // ── Step 1: Flow rates ───────────────────────────────────────
  const attaFlowKgMin = attaFlowKgHr / 60;          // kg/min

  // ── Step 2: Dilution factor ──────────────────────────────────
  // e.g. 3:7 → totalParts=10, dilutionFactor=10/3=3.333
  const totalParts    = ratioP + ratioD;
  const dilutionFactor = totalParts / ratioP;

  // ── Step 3: Pure premix extraction from output ───────────────
  // Pure premix = total output × (premixParts / totalParts)
  const expPurePremix = cal * (ratioP / totalParts);
  const actPurePremix = act * (ratioP / totalParts);

  // ── Step 4: Output deviation (based on pure premix only) ─────
  // % deviation = ((actual pure - expected pure) / expected pure) × 100
  const deviation = ((actPurePremix - expPurePremix) / expPurePremix) * 100;

  // ── Step 5: Iron level ───────────────────────────────────────
  // Iron (mg/kg) = (actualPurePremix g/min) / (attaFlow kg/min) × 1000 mg/g
  // = (actPurePremix / attaFlowKgMin) × 1000
  const iron = (actPurePremix / attaFlowKgMin) * 1000;

  // ── Step 6: Calibration status ───────────────────────────────
  let statusText  = "";
  let statusClass = "";

  if (iron < IRON_RED_MIN || iron > IRON_RED_MAX) {
    statusText  = "Major Calibration Required";
    statusClass = "red";
  } else if (iron >= IRON_GREEN_MIN && iron <= IRON_GREEN_MAX) {
    statusText  = "No Calibration Required";
    statusClass = "green";
  } else {
    statusText  = "Minor Calibration Required";
    statusClass = "yellow";
  }

  // ── Render results ───────────────────────────────────────────
  document.getElementById("expPurePremix").innerText   = expPurePremix.toFixed(3);
  document.getElementById("actPurePremix").innerText   = actPurePremix.toFixed(3);
  document.getElementById("deviation").innerText       = deviation.toFixed(2);
  document.getElementById("iron").innerText            = iron.toFixed(2);
  document.getElementById("dilutionFactor").innerText  = dilutionFactor.toFixed(4) + "×";
  document.getElementById("ratioDisplay").innerText    = ratioP + " : " + ratioD;
  document.getElementById("attaFlowDisplay").innerText = attaFlowKgHr + " kg/hr (" + attaFlowKgMin.toFixed(2) + " kg/min)";

  const deviationEl = document.getElementById("deviation");
  deviationEl.className = deviation < 0 ? "val-negative" : deviation > 0 ? "val-positive" : "val-ok";

  const statusDiv = document.getElementById("status");
  statusDiv.innerText  = statusText;
  statusDiv.className  = "status " + statusClass;

  document.getElementById("resultsBox").style.display = "block";
}

// ── Live hint: expected output from flow + ratio ─────────────
function updateHint() {
  const attaFlowKgHr = parseFloat(document.getElementById("attaFlow").value);
  const ratioP       = parseFloat(document.getElementById("ratioP").value);
  const ratioD       = parseFloat(document.getElementById("ratioD").value);
  const hint         = document.getElementById("expectedHint");

  if (attaFlowKgHr > 0 && ratioP > 0 && ratioD > 0) {
    const attaFlowKgMin  = attaFlowKgHr / 60;
    const purePremix     = attaFlowKgMin * (STANDARD_ADDITION / 1000); // g/min
    const totalOutput    = purePremix * ((ratioP + ratioD) / ratioP);
    hint.textContent     = "Expected calibration output: " + totalOutput.toFixed(2) + " g/min  |  Pure premix: " + purePremix.toFixed(3) + " g/min";
    hint.style.display   = "block";
  } else {
    hint.style.display   = "none";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  ["attaFlow","ratioP","ratioD"].forEach(function(id) {
    document.getElementById(id).addEventListener("input", updateHint);
  });
  document.querySelectorAll("input[type='number']").forEach(function (input) {
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") calculate();
    });
  });
});
