export interface ProgressMeterController {
  start: () => void;
  stop: () => void;
}

export function createProgressMeter({
  generationMeter,
  generationMeterFill,
}: {
  generationMeter: HTMLDivElement;
  generationMeterFill: HTMLDivElement;
}): ProgressMeterController {
  let syntheticMeterTimeout: number | null = null;
  let syntheticMeterValue = 0;

  return {
    start,
    stop,
  };

  function start(): void {
    generationMeter.hidden = false;
    generationMeter.setAttribute("aria-hidden", "false");

    if (syntheticMeterTimeout !== null) {
      return;
    }

    syntheticMeterValue = randomBetween(8, 18);
    setProgress(syntheticMeterValue);
    scheduleTick();
  }

  function stop(): void {
    if (syntheticMeterTimeout !== null) {
      window.clearTimeout(syntheticMeterTimeout);
      syntheticMeterTimeout = null;
    }

    syntheticMeterValue = 0;
    setProgress(0);
    generationMeter.hidden = true;
    generationMeter.setAttribute("aria-hidden", "true");
  }

  function scheduleTick(): void {
    syntheticMeterTimeout = window.setTimeout(() => {
      advance();
      scheduleTick();
    }, randomBetween(700, 1300));
  }

  function advance(): void {
    const shouldDip =
      syntheticMeterValue > 82 ? Math.random() < 0.48 : Math.random() < 0.18;
    let nextValue = shouldDip
      ? syntheticMeterValue - randomBetween(10, 24)
      : syntheticMeterValue + randomBetween(6, 17);

    if (syntheticMeterValue < 14) {
      nextValue = randomBetween(18, 34);
    }

    syntheticMeterValue = clamp(nextValue, 1, 99);
    setProgress(syntheticMeterValue);
  }

  function setProgress(value: number): void {
    generationMeterFill.style.transform = `scaleX(${value / 100})`;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
