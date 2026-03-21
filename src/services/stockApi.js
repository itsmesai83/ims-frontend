// src/services/stockApi.js
// Free Indian Stock Market API — no API key required
// Docs: https://github.com/0xramm/Indian-Stock-Market-API

const STOCK_API_BASE = 'https://military-jobye-haiqstudios-14f59639.koyeb.app';

/**
 * Build the symbol string based on stock name and exchange.
 * NSE → SYMBOL or SYMBOL.NS
 * BSE → SYMBOL.BO
 */
export const buildSymbol = (stockName, exchange) => {
  // Strip spaces and convert to uppercase — API expects ticker symbols
  const ticker = stockName.trim().toUpperCase().replace(/\s+/g, '');
  if (exchange === 'BSE') return `${ticker}.BO`;
  return `${ticker}.NS`; // NSE is default
};

/**
 * Fetch live price for a single stock.
 * Returns { price, change, changePercent } or null on failure.
 */
export const fetchStockPrice = async (stockName, exchange) => {
  const symbol = buildSymbol(stockName, exchange);
  try {
    const res = await fetch(`${STOCK_API_BASE}/stock?symbol=${symbol}&res=num`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.status !== 'success') return null;
    const info = data.data;
    return {
      symbol,
      price:         Number(info.current_price)   || null,
      change:        Number(info.change)           || 0,
      changePercent: Number(info.percent_change)   || 0,
    };
  } catch {
    return null;
  }
};

/**
 * Fetch live prices for multiple stocks in parallel.
 * Returns a map: { stockName_exchange: { price, change, changePercent } }
 */
export const fetchAllStockPrices = async (rows) => {
  const results = {};
  await Promise.all(
    rows.map(async (row) => {
      const key   = `${row.stock_name}_${row.exchange}`;
      const data  = await fetchStockPrice(row.stock_name, row.exchange);
      results[key] = data;
    })
  );
  return results;
};
