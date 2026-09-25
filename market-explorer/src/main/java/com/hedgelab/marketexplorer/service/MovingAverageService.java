package com.hedgelab.marketexplorer.service;

import com.hedgelab.marketexplorer.dto.market.StockPriceResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
public class MovingAverageService {

    public List<BigDecimal> sma(
            List<StockPriceResponse> prices,
            int period
    ) {
        List<BigDecimal> result = new ArrayList<>();

        for (int i = 0; i < prices.size(); i++) {

            if (i + 1 < period) {
                result.add(null);
                continue;
            }

            BigDecimal sum = BigDecimal.ZERO;

            for (int j = i - period + 1; j <= i; j++) {
                sum = sum.add(prices.get(j).close());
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
            List<StockPriceResponse> prices,
            int period
    ) {
        List<BigDecimal> result = new ArrayList<>();

        if (prices.isEmpty()) {
            return result;
        }

        BigDecimal multiplier =
                BigDecimal.valueOf(2.0 / (period + 1));

        BigDecimal ema = null;

        for (int i = 0; i < prices.size(); i++) {

            BigDecimal close =
                    prices.get(i).close();

            if (i + 1 < period) {
                result.add(null);
                continue;
            }

            if (ema == null) {

                BigDecimal sum = BigDecimal.ZERO;

                for (int j = i - period + 1; j <= i; j++) {
                    sum = sum.add(
                            prices.get(j).close()
                    );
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
                        .setScale(
                                6,
                                RoundingMode.HALF_UP
                        );
            }

            result.add(ema);
        }

        return result;
    }
}