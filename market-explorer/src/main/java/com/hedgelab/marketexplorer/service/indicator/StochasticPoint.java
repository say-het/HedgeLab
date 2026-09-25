package com.hedgelab.marketexplorer.service.indicator;

import java.math.BigDecimal;

public record StochasticPoint(
        BigDecimal k,
        BigDecimal d
) {}
