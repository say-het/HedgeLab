import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api",
});

export interface StockPrice {
    timestamp: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface StockPricePage {
    content: StockPrice[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface CompanySearchResult {
    symbol: string;
    name: string;
    exchange: string;
    type: string;
}

export interface MarketMetrics {
    lastPrice: number;
    dailyReturn: number;
    cumulativeReturn: number;
    volatility: number;
    annualizedVolatility: number;
    periodHigh: number;
    periodLow: number;
    averageVolume: number;
}

export async function getHistory(
    symbol: string,
    from: string,
    to: string,
    page = 0,
    size = 100
): Promise<StockPricePage> {

    const response = await api.get(
        `/market-data/${symbol}/history`,
        {
            params: {
                from,
                to,
                page,
                size,
            },
        }
    );

    return response.data;
}

export async function getMetrics(
    symbol: string,
    from: string,
    to: string
): Promise<MarketMetrics> {

    const response = await api.get(
        `/market-data/${symbol}/metrics`,
        {
            params: {
                from,
                to,
            },
        }
    );

    return response.data;
}

export async function searchCompanies(
    query: string
): Promise<CompanySearchResult[]> {

    const response = await api.get(
        "/companies/search",
        {
            params: {
                q: query,
            },
        }
    );

    return response.data;
}