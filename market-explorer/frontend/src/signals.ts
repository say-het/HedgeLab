import type { IndicatorPoint } from "./indicators";

export type CrossoverDirection = "BULLISH" | "BEARISH";

export interface CrossoverSignal {
    direction: CrossoverDirection;
    timestamp: string;
    price: number;
    fastValue: number;
    slowValue: number;
}

export function findLatestSmaCrossover(
    data: IndicatorPoint[]
): CrossoverSignal | null {
    for (let index = data.length - 1; index > 0; index--) {
        const current = data[index];
        const previous = data[index - 1];

        if (
            current.sma20 === null ||
            current.sma50 === null ||
            previous.sma20 === null ||
            previous.sma50 === null
        ) {
            continue;
        }

        const crossedAbove =
            previous.sma20 <= previous.sma50 &&
            current.sma20 > current.sma50;

        const crossedBelow =
            previous.sma20 >= previous.sma50 &&
            current.sma20 < current.sma50;

        if (crossedAbove || crossedBelow) {
            return {
                direction: crossedAbove ? "BULLISH" : "BEARISH",
                timestamp: current.timestamp,
                price: current.close,
                fastValue: current.sma20,
                slowValue: current.sma50
            };
        }
    }

    return null;
}
