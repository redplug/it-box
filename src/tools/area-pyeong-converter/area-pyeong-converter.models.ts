export function squareMetersToPyeong(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('tools.area-pyeong-converter.errors.invalidInput');
  }
  return (value * 121) / 400;
}
export function pyeongToSquareMeters(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('tools.area-pyeong-converter.errors.invalidInput');
  }
  return (value * 400) / 121;
}
