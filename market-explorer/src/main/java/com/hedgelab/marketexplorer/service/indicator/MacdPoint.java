package com.hedgelab.marketexplorer.service.indicator;

import java.math.BigDecimal;

public record MacdPoint(
        BigDecimal macd,
        BigDecimal signal,
        BigDecimal histogram
) {}
