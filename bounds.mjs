// P is dimensionless; excessEnergy is measured in hopping units t.
export function comparePair(correlation, excessEnergy, certificate) {
  if (![correlation, excessEnergy].every(Number.isFinite) ||
      correlation < 0 || correlation > 0.005 || excessEnergy < 0 || excessEnergy > 0.36) {
    throw new RangeError("Trial inputs fall outside the notebook range.");
  }
  const alpha = certificate.generalized_upper;
  if (!(alpha > 0) || certificate.lambda_exact !== "1/9") {
    throw new Error("Unexpected certificate normalization.");
  }
  const minimumEnergy = correlation / alpha;
  return { minimumEnergy, minimumWeight: 9 * correlation,
    shortfall: minimumEnergy - excessEnergy, energyConsistent: excessEnergy >= minimumEnergy };
}

// The energy slider steps by 0.001 t. Keep the bound independent of the
// selected trial and retain extra digits where five would erase a real gap.
export function displayEnergy({minimumEnergy,shortfall}) {
  const lowerTick = Math.floor(minimumEnergy * 1000) / 1000;
  const nearTick = minimumEnergy > lowerTick && minimumEnergy - lowerTick < 1e-5;
  return {
    minimum: floorBound(minimumEnergy, nearTick ? 8 : 5),
    gap: shortfall > 0 ? shortfall.toFixed(shortfall < 1e-5 ? 8 : 5) : null,
  };
}

export function floorBound(value, decimals) {
  // All UI quantities passed here are nonnegative lower bounds. Round downward.
  const scale = 10 ** decimals;
  return (Math.floor(value * scale + Number.EPSILON * Math.max(1,value * scale)) / scale).toFixed(decimals);
}
