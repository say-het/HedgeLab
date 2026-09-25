package com.hedgelab.marketexplorer.service.indicator;

import java.math.BigDecimal;

public record BollingerPoint(
        BigDecimal middleBand,
        BigDecimal upperBand,
        BigDecimal lowerBand
) {}
