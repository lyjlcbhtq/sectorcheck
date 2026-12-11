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

export function floorBound(value, decimals) {
  // All UI quantities passed here are nonnegative lower bounds. Round downward.
  const scale = 10 ** decimals;
  return (Math.floor(value * scale + Number.EPSILON * Math.max(1,value * scale)) / scale).toFixed(decimals);
}
