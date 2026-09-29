package com.hedgelab.marketexplorer.service.indicator;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.springframework.lang.NonNull;

@Service
public class MarketIndicatorService {

    public List<BigDecimal> sma(
            @NonNull List<BigDecimal> closes,
            int period
    ) {
        List<BigDecimal> result = new ArrayList<>();

        if (period <= 0) {
            throw new IllegalArgumentException(
                    "Period must be greater than zero."
            );
        }

        for (int i = 0; i < closes.size(); i++) {
            if (i + 1 < period) {
                result.add(null);
                continue;
            }

            BigDecimal sum = BigDecimal.ZERO;

            for (int j = i - period + 1; j <= i; j++) {
                sum = sum.add(closes.get(j));
            }

            result.add(
                    sum.divide(
                            BigDecimal.valueOf(period),
                            6,
                            RoundingMode.HALF_UP
                    )
            );
        }

        return result;
    }

    public List<BigDecimal> ema(
            @NonNull List<BigDecimal> closes,
            int period
    ) {
        List<BigDecimal> result = new ArrayList<>();

        if (period <= 0) {
            throw new IllegalArgumentException(
                    "Period must be greater than zero."
            );
        }

        if (closes.isEmpty()) {
            return result;
        }

        BigDecimal multiplier =
                BigDecimal.valueOf(2.0 / (period + 1));

        BigDecimal ema = null;

        for (int i = 0; i < closes.size(); i++) {
            BigDecimal close = closes.get(i);

            if (i + 1 < period) {
                result.add(null);
                continue;
            }

            if (ema == null) {
                BigDecimal sum = BigDecimal.ZERO;

                for (int j = i - period + 1; j <= i; j++) {
                    sum = sum.add(closes.get(j));
                }

                ema = sum.divide(
                        BigDecimal.valueOf(period),
                        6,
                        RoundingMode.HALF_UP
                );
            } else {
                ema = close
                        .subtract(ema)
                        .multiply(multiplier)
                        .add(ema)
                        .setScale(6, RoundingMode.HALF_UP);
            }

            result.add(ema);
        }

        return result;
    }

    public List<BigDecimal> rsi(
            @NonNull List<BigDecimal> closes,
            int period
    ) {
        List<BigDecimal> result = new ArrayList<>();

        if (period <= 0) {
            throw new IllegalArgumentException(
                    "Period must be greater than zero."
            );
        }

        if (closes.isEmpty()) {
            return result;
        }

        BigDecimal avgGain = BigDecimal.ZERO;
        BigDecimal avgLoss = BigDecimal.ZERO;

        for (int i = 1; i <= period; i++) {
            BigDecimal delta = closes.get(i)
                    .subtract(closes.get(i - 1));

            if (delta.compareTo(BigDecimal.ZERO) > 0) {
                avgGain = avgGain.add(delta);
            } else {
                avgLoss = avgLoss.add(delta.abs());
            }
        }

        avgGain = avgGain.divide(
                BigDecimal.valueOf(period),
                12,
                RoundingMode.HALF_UP
        );

        avgLoss = avgLoss.divide(
                BigDecimal.valueOf(period),
                12,
                RoundingMode.HALF_UP
        );

        for (int i = 0; i < closes.size(); i++) {
            if (i <= period) {
                result.add(null);
                continue;
            }

            if (i == period) {
                result.add(calculateRsi(avgGain, avgLoss));
                continue;
            }

            BigDecimal delta = closes.get(i)
                    .subtract(closes.get(i - 1));

            BigDecimal gain = delta.max(BigDecimal.ZERO);
            BigDecimal loss = delta.negate().max(BigDecimal.ZERO);

            avgGain = avgGain.multiply(
                            BigDecimal.valueOf(period - 1)
                    )
                    .add(gain)
                    .divide(
                            BigDecimal.valueOf(period),
                            12,
                            RoundingMode.HALF_UP
                    );

            avgLoss = avgLoss.multiply(
                            BigDecimal.valueOf(period - 1)
                    )
                    .add(loss)
                    .divide(
                            BigDecimal.valueOf(period),
                            12,
                            RoundingMode.HALF_UP
                    );

            result.add(calculateRsi(avgGain, avgLoss));
        }

        return result;
    }

    public List<MacdPoint> macd(
            @NonNull List<BigDecimal> closes,
            int fastPeriod,
            int slowPeriod,
            int signalPeriod
    ) {
        if (closes == null || closes.isEmpty()) {
            return Collections.emptyList();
        }

        if (fastPeriod <= 0 || slowPeriod <= 0 || signalPeriod <= 0) {
            throw new IllegalArgumentException(
                    "Indicator periods must be greater than zero."
            );
        }

        if (fastPeriod >= slowPeriod) {
            throw new IllegalArgumentException(
                    "Fast period must be smaller than slow period."
            );
        }

        List<BigDecimal> fastEma = ema(closes, fastPeriod);
        List<BigDecimal> slowEma = ema(closes, slowPeriod);

        List<BigDecimal> macdLine = new ArrayList<>();
        List<BigDecimal> signalLine = new ArrayList<>(
                Collections.nCopies(closes.size(), null)
        );

        for (int i = 0; i < closes.size(); i++) {
            BigDecimal fastValue = fastEma.get(i);
            BigDecimal slowValue = slowEma.get(i);

            if (fastValue == null || slowValue == null) {
                macdLine.add(null);
            } else {
                macdLine.add(fastValue.subtract(slowValue));
            }
        }

        List<BigDecimal> validMacdValues = new ArrayList<>();

        for (BigDecimal value : macdLine) {
            if (value != null) {
                validMacdValues.add(value);
            }
        }

        List<BigDecimal> validSignalValues =
                ema(validMacdValues, signalPeriod);

        int validIndex = -1;

        for (int i = 0; i < macdLine.size(); i++) {
            if (macdLine.get(i) == null) {
                continue;
            }

            validIndex++;

            if (validIndex >= validSignalValues.size()) {
                continue;
            }

            BigDecimal signalValue = validSignalValues.get(validIndex);
            signalLine.set(i, signalValue);
        }

        List<MacdPoint> points = new ArrayList<>();

        for (int i = 0; i < closes.size(); i++) {
            BigDecimal macdValue = macdLine.get(i);
            BigDecimal signalValue = signalLine.get(i);

            if (macdValue == null || signalValue == null) {
                points.add(new MacdPoint(null, null, null));
                continue;
            }

            BigDecimal histogram =
                    macdValue.subtract(signalValue);

            points.add(new MacdPoint(
                    macdValue,
                    signalValue,
                    histogram
            ));
        }

        return points;
    }

    public List<BollingerPoint> bollingerBands(
            @NonNull List<BigDecimal> closes,
            int period,
            int k
    ) {
        if (closes == null || closes.isEmpty()) {
            return Collections.emptyList();
        }

        if (period <= 0) {
            throw new IllegalArgumentException(
                    "Period must be greater than zero."
            );
        }

        List<BollingerPoint> points = new ArrayList<>();

        for (int i = 0; i < closes.size(); i++) {
            if (i + 1 < period) {
                points.add(new BollingerPoint(null, null, null));
                continue;
            }

            List<BigDecimal> window = new ArrayList<>();

            for (int j = i - period + 1; j <= i; j++) {
                window.add(closes.get(j));
            }

            BigDecimal mean = window.stream()
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(
                            BigDecimal.valueOf(window.size()),
                            12,
                            RoundingMode.HALF_UP
                    );

            BigDecimal variance = BigDecimal.ZERO;

            for (BigDecimal value : window) {
                BigDecimal diff = value.subtract(mean);
                variance = variance.add(diff.multiply(diff));
            }

            BigDecimal stdDev = variance.divide(
                    BigDecimal.valueOf(window.size()),
                    12,
                    RoundingMode.HALF_UP
            ).sqrt(new java.math.MathContext(12, RoundingMode.HALF_UP));

            BigDecimal multiplier = BigDecimal.valueOf(k);
            BigDecimal upper = mean.add(stdDev.multiply(multiplier));
            BigDecimal lower = mean.subtract(stdDev.multiply(multiplier));

            points.add(new BollingerPoint(mean, upper, lower));
        }

        return points;
    }

    public List<BigDecimal> atr(
            @NonNull List<BigDecimal> highs,
            @NonNull List<BigDecimal> lows,
            @NonNull List<BigDecimal> closes,
            int period
    ) {
        if (highs == null || lows == null || closes == null) {
            return Collections.emptyList();
        }

        if (highs.size() != lows.size() || highs.size() != closes.size()) {
            throw new IllegalArgumentException(
                    "High, low, and close lists must have the same size."
            );
        }

        if (period <= 0) {
            throw new IllegalArgumentException(
                    "Period must be greater than zero."
            );
        }

        List<BigDecimal> result = new ArrayList<>(
                Collections.nCopies(highs.size(), null)
        );

        if (highs.isEmpty()) {
            return result;
        }

        List<BigDecimal> trueRanges = new ArrayList<>(
                Collections.nCopies(highs.size(), null)
        );

        for (int i = 1; i < highs.size(); i++) {
            BigDecimal highLow = highs.get(i).subtract(lows.get(i));
            BigDecimal highPrevClose = highs.get(i)
                    .subtract(closes.get(i - 1))
                    .abs();
            BigDecimal lowPrevClose = lows.get(i)
                    .subtract(closes.get(i - 1))
                    .abs();

            BigDecimal trueRange = highLow.max(highPrevClose)
                    .max(lowPrevClose);

            trueRanges.set(i, trueRange);
        }

        if (highs.size() <= period) {
            return result;
        }

        BigDecimal firstAtr = BigDecimal.ZERO;

        for (int i = 1; i <= period; i++) {
            BigDecimal tr = trueRanges.get(i);
            if (tr == null) {
                continue;
            }
            firstAtr = firstAtr.add(tr);
        }

        firstAtr = firstAtr.divide(
                BigDecimal.valueOf(period),
                6,
                RoundingMode.HALF_UP
        );
        result.set(period, firstAtr);

        for (int i = period + 1; i < highs.size(); i++) {
            BigDecimal previousAtr = result.get(i - 1);
            BigDecimal currentTr = trueRanges.get(i);

            if (previousAtr == null || currentTr == null) {
                continue;
            }

            BigDecimal atr = previousAtr.multiply(
                            BigDecimal.valueOf(period - 1)
                    )
                    .add(currentTr)
                    .divide(
                            BigDecimal.valueOf(period),
                            6,
                            RoundingMode.HALF_UP
                    );

            result.set(i, atr);
        }

        return result;
    }

    public List<StochasticPoint> stochasticOscillator(
            @NonNull List<BigDecimal> highs,
            @NonNull List<BigDecimal> lows,
            @NonNull List<BigDecimal> closes,
            int period,
            int smoothK,
            int smoothD
    ) {
        if (highs == null || lows == null || closes == null) {
            return Collections.emptyList();
        }

        if (highs.size() != lows.size() || highs.size() != closes.size()) {
            throw new IllegalArgumentException(
                    "High, low, and close lists must have the same size."
            );
        }

        if (period <= 0 || smoothK <= 0 || smoothD <= 0) {
            throw new IllegalArgumentException(
                    "Periods must be greater than zero."
            );
        }

        List<StochasticPoint> result = new ArrayList<>();

        for (int i = 0; i < closes.size(); i++) {
            if (i + 1 < period) {
                result.add(new StochasticPoint(null, null));
                continue;
            }

            BigDecimal lowestLow = lows.get(i);
            BigDecimal highestHigh = highs.get(i);

            for (int j = i - period + 1; j <= i; j++) {
                if (lows.get(j).compareTo(lowestLow) < 0) {
                    lowestLow = lows.get(j);
                }
                if (highs.get(j).compareTo(highestHigh) > 0) {
                    highestHigh = highs.get(j);
                }
            }

            BigDecimal range = highestHigh.subtract(lowestLow);
            BigDecimal kValue;

            if (range.compareTo(BigDecimal.ZERO) == 0) {
                kValue = BigDecimal.ZERO;
            } else {
                BigDecimal numerator = closes.get(i).subtract(lowestLow);
                kValue = numerator
                        .multiply(BigDecimal.valueOf(100))
                        .divide(range, 6, RoundingMode.HALF_UP);
            }

            result.add(new StochasticPoint(kValue, null));
        }

        List<BigDecimal> kValues = new ArrayList<>();
        for (StochasticPoint point : result) {
            if (point.k() != null) {
                kValues.add(point.k());
            }
        }

        List<BigDecimal> dValues = new ArrayList<>();
        for (int i = 0; i < kValues.size(); i++) {
            if (i + 1 < smoothK) {
                continue;
            }

            BigDecimal sum = BigDecimal.ZERO;
            for (int j = i - smoothK + 1; j <= i; j++) {
                sum = sum.add(kValues.get(j));
            }

            BigDecimal dValue = sum.divide(
                    BigDecimal.valueOf(smoothK),
                    6,
                    RoundingMode.HALF_UP
            );
            dValues.add(dValue);
        }

        for (int i = 0; i < result.size(); i++) {
            StochasticPoint point = result.get(i);
            if (point.k() == null) {
                continue;
            }

            int valueIndex = 0;
            for (int j = 0; j <= i; j++) {
                if (result.get(j).k() != null) {
                    valueIndex++;
                }
            }

            if (valueIndex < smoothK) {
                continue;
            }

            int dIndex = valueIndex - smoothK;
            if (dIndex >= 0 && dIndex < dValues.size()) {
                result.set(i, new StochasticPoint(point.k(), dValues.get(dIndex)));
            }
        }

        return result;
    }

    public List<BigDecimal> roc(
            @NonNull List<BigDecimal> closes,
            int period
    ) {
        if (closes == null || closes.isEmpty()) {
            return Collections.emptyList();
        }

        if (period <= 0) {
            throw new IllegalArgumentException(
                    "Period must be greater than zero."
            );
        }

        List<BigDecimal> result = new ArrayList<>(
                Collections.nCopies(closes.size(), null)
        );

        for (int i = 0; i < closes.size(); i++) {
            if (i < period) {
                continue;
            }

            BigDecimal current = closes.get(i);
            BigDecimal previous = closes.get(i - period);

            if (previous.compareTo(BigDecimal.ZERO) == 0) {
                result.set(i, BigDecimal.ZERO);
                continue;
            }

            BigDecimal change = current.subtract(previous);
            BigDecimal pctChange = change
                    .divide(previous, 12, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));

            result.set(i, pctChange);
        }

        return result;
    }

    private BigDecimal calculateRsi(
            BigDecimal avgGain,
            BigDecimal avgLoss
    ) {
        if (avgLoss.compareTo(BigDecimal.ZERO) == 0) {
            if (avgGain.compareTo(BigDecimal.ZERO) == 0) {
                return BigDecimal.valueOf(50);
            }
            return BigDecimal.valueOf(100);
        }

        if (avgGain.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal rs = avgGain.divide(
                avgLoss,
                12,
                RoundingMode.HALF_UP
        );

        BigDecimal onePlusRs = BigDecimal.ONE.add(rs);

        BigDecimal ratio = BigDecimal.valueOf(100)
                .divide(onePlusRs, 12, RoundingMode.HALF_UP);

        return BigDecimal.valueOf(100)
                .subtract(ratio);
    }
}
