import type { StockPrice } from "./api";

export interface IndicatorPoint {
    timestamp: string;
    close: number;
    volume: number;
    volumeSma20: number | null;
    obv: number;
    rollingVolatility: number | null;
    sma20: number | null;
    sma50: number | null;
    sma200: number | null;
    ema20: number | null;
    rsi: number | null;
    macd: number | null;
    signal: number | null;
    histogram: number | null;
    bollingerUpper: number | null;
    bollingerMiddle: number | null;
    bollingerLower: number | null;
    atr: number | null;
    stochasticK: number | null;
    stochasticD: number | null;
    roc: number | null;
}

function sma(
    data: StockPrice[],
    period: number
): (number | null)[] {

    return data.map((_, index) => {

        if (index + 1 < period) {
            return null;
        }

        let sum = 0;

        for (
            let i = index - period + 1;
            i <= index;
            i++
        ) {
            sum += data[i].close;
        }

        return sum / period;
    });
}

function ema(
    data: StockPrice[],
    period: number
): (number | null)[] {

    const result =
        new Array<number | null>(
            data.length
        ).fill(null);

    if (data.length < period) {
        return result;
    }

    let sum = 0;

    for (let i = 0; i < period; i++) {
        sum += data[i].close;
    }

    let previous =
        sum / period;

    result[period - 1] = previous;

    const multiplier =
        2 / (period + 1);

    for (
        let i = period;
        i < data.length;
        i++
    ) {

        previous =
            (data[i].close - previous)
            * multiplier
            + previous;

        result[i] = previous;
    }

    return result;
}
export function rsi(
    data: StockPrice[],
    period = 14
): (number | null)[] {

    const result =
        new Array<number | null>(
            data.length
        ).fill(null);

    if (data.length <= period) {
        return result;
    }

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {

        const change =
            data[i].close -
            data[i - 1].close;

        if (change > 0) {
            gains += change;
        } else {
            losses -= change;
        }
    }

    let averageGain =
        gains / period;

    let averageLoss =
        losses / period;

    function calculateRsi(
        gain: number,
        loss: number
    ): number {

        if (loss === 0) {
            return 100;
        }

        const rs = gain / loss;

        return 100 - (100 / (1 + rs));
    }

    result[period] =
        calculateRsi(
            averageGain,
            averageLoss
        );

    for (
        let i = period + 1;
        i < data.length;
        i++
    ) {

        const change =
            data[i].close -
            data[i - 1].close;

        const gain =
            change > 0 ? change : 0;

        const loss =
            change < 0 ? -change : 0;

        averageGain =
            (
                averageGain * (period - 1)
                + gain
            ) / period;

        averageLoss =
            (
                averageLoss * (period - 1)
                + loss
            ) / period;

        result[i] =
            calculateRsi(
                averageGain,
                averageLoss
            );
    }

    return result;
}
export interface MacdPoint {
    macd: number | null;
    signal: number | null;
    histogram: number | null;
}

export function macd(
    data: StockPrice[],
    fastPeriod = 12,
    slowPeriod = 26,
    signalPeriod = 9
): MacdPoint[] {

    const fast =
        ema(data, fastPeriod);

    const slow =
        ema(data, slowPeriod);

    const macdValues =
        data.map((_, i) => {

            if (
                fast[i] === null ||
                slow[i] === null
            ) {
                return null;
            }

            return (
                fast[i]! -
                slow[i]!
            );
        });

    const signal =
        new Array<number | null>(
            data.length
        ).fill(null);

    const validMacd: number[] = [];

    for (const value of macdValues) {

        if (value !== null) {
            validMacd.push(value);
        }
    }

    if (validMacd.length >= signalPeriod) {

        let sum = 0;

        for (
            let i = 0;
            i < signalPeriod;
            i++
        ) {
            sum += validMacd[i];
        }

        let previous =
            sum / signalPeriod;

        let validIndex =
            signalPeriod - 1;

        let originalIndex =
            macdValues.findIndex(
                value => value !== null
            ) + validIndex;

        signal[originalIndex] =
            previous;

        const multiplier =
            2 / (signalPeriod + 1);

        for (
            let i = validIndex + 1;
            i < validMacd.length;
            i++
        ) {

            previous =
                (
                    validMacd[i] -
                    previous
                ) * multiplier +
                previous;

            originalIndex =
                macdValues.findIndex(
                    value => value !== null
                ) + i;

            signal[originalIndex] =
                previous;
        }
    }

    return data.map((_, i) => {

        const m = macdValues[i];
        const s = signal[i];

        return {
            macd: m,
            signal: s,
            histogram:
                m !== null && s !== null
                    ? m - s
                    : null
        };
    });
}

function bollingerBands(
    data: StockPrice[],
    period = 20,
    k = 2
): { upper: number | null; middle: number | null; lower: number | null }[] {

    return data.map((_, index) => {

        if (index + 1 < period) {
            return {
                upper: null,
                middle: null,
                lower: null
            };
        }

        const window = [] as number[];

        for (let i = index - period + 1; i <= index; i++) {
            window.push(data[i].close);
        }

        const mean =
            window.reduce((sum, value) => sum + value, 0) /
            period;

        const variance =
            window.reduce(
                (sum, value) => sum + (value - mean) ** 2,
                0
            ) / period;

        const stdDev = Math.sqrt(variance);

        return {
            upper: mean + k * stdDev,
            middle: mean,
            lower: mean - k * stdDev
        };
    });
}

function atr(
    data: StockPrice[],
    period = 14
): (number | null)[] {

    const result = new Array<number | null>(data.length).fill(null);

    if (data.length <= 1) {
        return result;
    }

    const trueRanges = new Array<number | null>(data.length).fill(null);

    for (let i = 1; i < data.length; i++) {
        const tr = Math.max(
            data[i].high - data[i].low,
            Math.abs(data[i].high - data[i - 1].close),
            Math.abs(data[i].low - data[i - 1].close)
        );

        trueRanges[i] = tr;
    }

    if (data.length <= period) {
        return result;
    }

    let firstAtr = 0;

    for (let i = 1; i <= period; i++) {
        const value = trueRanges[i];
        if (value !== null) {
            firstAtr += value;
        }
    }

    result[period] = firstAtr / period;

    for (let i = period + 1; i < data.length; i++) {
        const previousAtr = result[i - 1];
        const currentTr = trueRanges[i];

        if (previousAtr === null || currentTr === null) {
            continue;
        }

        result[i] = ((previousAtr * (period - 1)) + currentTr) / period;
    }

    return result;
}

function stochasticOscillator(
    data: StockPrice[],
    period = 14,
    _smoothK = 3,
    _smoothD = 3
): { k: number | null; d: number | null }[] {

    const output = data.map(() => ({ k: null as number | null, d: null as number | null }));

    for (let i = 0; i < data.length; i++) {
        if (i + 1 < period) {
            continue;
        }

        let lowestLow = data[i].low;
        let highestHigh = data[i].high;

        for (let j = i - period + 1; j <= i; j++) {
            lowestLow = Math.min(lowestLow, data[j].low);
            highestHigh = Math.max(highestHigh, data[j].high);
        }

        const range = highestHigh - lowestLow;
        const k = range === 0
            ? 0
            : ((data[i].close - lowestLow) / range) * 100;

        output[i].k = k;
    }

    const kValues = output
        .map(point => point.k)
        .filter((value): value is number => value !== null);

    for (let i = 0; i < kValues.length; i++) {
        if (i + 1 < _smoothK) {
            continue;
        }

        let sum = 0;
        for (let j = i - _smoothK + 1; j <= i; j++) {
            sum += kValues[j];
        }

        const d = sum / _smoothK;
        const index = output.findIndex(
            (point, position) => point.k !== null && position >= (i - _smoothK + 1) && position === i
        );

        if (index >= 0) {
            output[index].d = d;
        }
    }

    return output;
}

function roc(
    data: StockPrice[],
    period = 12
): (number | null)[] {

    const result = new Array<number | null>(data.length).fill(null);

    for (let i = period; i < data.length; i++) {
        const previous = data[i - period].close;
        const current = data[i].close;

        if (previous === 0) {
            result[i] = 0;
            continue;
        }

        result[i] = ((current - previous) / previous) * 100;
    }

    return result;
}

function volumeSma(
    data: StockPrice[],
    period: number
): (number | null)[] {
    return data.map((_, index) => {
        if (index + 1 < period) {
            return null;
        }

        let sum = 0;
        for (let i = index - period + 1; i <= index; i++) {
            sum += data[i].volume;
        }

        return sum / period;
    });
}

function obv(data: StockPrice[]): number[] {
    const result = new Array<number>(data.length).fill(0);

    for (let i = 1; i < data.length; i++) {
        if (data[i].close > data[i - 1].close) {
            result[i] = result[i - 1] + data[i].volume;
        } else if (data[i].close < data[i - 1].close) {
            result[i] = result[i - 1] - data[i].volume;
        } else {
            result[i] = result[i - 1];
        }
    }

    return result;
}

function rollingVolatility(
    data: StockPrice[],
    period = 20
): (number | null)[] {
    const result = new Array<number | null>(data.length).fill(null);

    if (data.length <= period) {
        return result;
    }

    const returns = data.map((item, index) => {
        if (index === 0 || data[index - 1].close === 0) {
            return null;
        }

        return (item.close - data[index - 1].close) / data[index - 1].close;
    });

    for (let index = period; index < data.length; index++) {
        const window = returns.slice(index - period + 1, index + 1);

        if (window.some((value) => value === null)) {
            continue;
        }

        const validReturns = window as number[];
        const mean = validReturns.reduce((sum, value) => sum + value, 0) / period;
        const variance = validReturns.reduce(
            (sum, value) => sum + (value - mean) ** 2,
            0
        ) / (period - 1);

        result[index] = Math.sqrt(variance);
    }

    return result;
}

export function addIndicators(
    data: StockPrice[]
): IndicatorPoint[] {

    const sma20 =
        sma(data, 20);

    const sma50 =
        sma(data, 50);

    const sma200 =
        sma(data, 200);

    const ema20 =
        ema(data, 20);

    const rsiValues =
        rsi(data);

    const macdValues =
        macd(data);

    const bollingerValues =
        bollingerBands(data);

    const atrValues =
        atr(data);

    const stochasticValues =
        stochasticOscillator(data);

    const rocValues =
        roc(data);

    const volumeSma20 =
        volumeSma(data, 20);

    const obvValues =
        obv(data);

    const rollingVolatilityValues =
        rollingVolatility(data);

    return data.map(
        (item, index) => ({
            timestamp: item.timestamp,
            close: item.close,
            volume: item.volume,
            volumeSma20: volumeSma20[index],
            obv: obvValues[index],
            rollingVolatility: rollingVolatilityValues[index],
            sma20: sma20[index],
            sma50: sma50[index],
            sma200: sma200[index],
            ema20: ema20[index],
            rsi: rsiValues[index],
            macd: macdValues[index]?.macd ?? null,
            signal: macdValues[index]?.signal ?? null,
            histogram: macdValues[index]?.histogram ?? null,
            bollingerUpper: bollingerValues[index]?.upper ?? null,
            bollingerMiddle: bollingerValues[index]?.middle ?? null,
            bollingerLower: bollingerValues[index]?.lower ?? null,
            atr: atrValues[index],
            stochasticK: stochasticValues[index]?.k ?? null,
            stochasticD: stochasticValues[index]?.d ?? null,
            roc: rocValues[index]
        })
    );
}