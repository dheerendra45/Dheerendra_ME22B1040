import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";
const UPDATE_INTERVAL = 2000;
const ANALYTICS_INTERVAL = 5000;
const ALERTS_INTERVAL = 3000;

export const useLiveData = () => {
  const [ticks, setTicks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState("BTCUSDT");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const currentSymbolRef = useRef(selectedSymbol); // Track current symbol

  // Fetch historical data with timeframe support
  const fetchData = useCallback(
    async (timeframe = "1m") => {
      try {
        console.log(
          `🔄 Fetching data for ${selectedSymbol} with timeframe ${timeframe}`
        );

        // Adjust limit based on timeframe - Request MORE candles for better visualization
        const limits = {
          "30s": 200, // 100 minutes of data
          "1m": 200, // 200 minutes = 3.3 hours
          "5m": 200, // 1000 minutes = 16 hours
          "15m": 100, // 1500 minutes = 25 hours
          "1h": 100, // 100 hours = 4 days
          "4h": 50, // 200 hours = 8 days
          "1d": 30, // 30 days
        };

        const response = await axios.get(`${API_BASE_URL}/data/`, {
          params: {
            symbol: selectedSymbol,
            limit: limits[timeframe] || 500,
            timeframe: timeframe,
          },
        });

        console.log(`📊 Response status: ${response.status}`);
        console.log(`📊 Response data:`, response.data);

        if (response.data?.candles) {
          // Normalize the data format - backend uses 'time' field
          const normalizedCandles = response.data.candles.map((candle) => ({
            ...candle,
            // Ensure we have both time and timestamp fields
            timestamp: candle.time
              ? new Date(candle.time).getTime() / 1000
              : candle.timestamp,
          }));

          console.log(`📈 Setting ${normalizedCandles.length} candles`);
          console.log(`📈 First candle:`, normalizedCandles[0]);
          console.log(
            `📈 Last candle:`,
            normalizedCandles[normalizedCandles.length - 1]
          );

          // CRITICAL FIX: Only replace ticks if we're doing initial load, symbol change, or timeframe change
          // Otherwise preserve existing ticks and merge intelligently
          setTicks((prevTicks) => {
            // If symbol changed, ALWAYS replace data (don't preserve old symbol's data!)
            if (currentSymbolRef.current !== selectedSymbol) {
              console.log(
                `🔄 Symbol changed from ${currentSymbolRef.current} to ${selectedSymbol} - Loading new data`
              );
              currentSymbolRef.current = selectedSymbol;
              return normalizedCandles;
            }

            // If no previous ticks or timeframe changed, replace completely
            if (prevTicks.length === 0 || timeframe !== "1m") {
              return normalizedCandles;
            }

            // Otherwise, merge: keep live updates from WebSocket
            // Only update if we got significantly different data (like more historical candles)
            if (normalizedCandles.length > prevTicks.length + 10) {
              return normalizedCandles;
            }

            // Don't replace if data is similar - preserve WebSocket updates
            console.log(
              "⚡ Preserving existing candles to keep WebSocket updates"
            );
            return prevTicks;
          });
          setError(null);
        } else {
          console.warn("⚠️ No candles in response");
        }
        setLoading(false);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
        setError("Failed to fetch data. Retrying...");
        setLoading(false);
      }
    },
    [selectedSymbol]
  );

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const [analyticsResponse, tickerResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/analytics/`, {
          params: { symbol: selectedSymbol, window: 30 },
        }),
        axios.get(`${API_BASE_URL}/data/ticker24h`, {
          params: { symbol: selectedSymbol },
        }),
      ]);

      if (analyticsResponse.data && tickerResponse.data) {
        // Merge analytics with real 24h ticker data
        const mergedAnalytics = {
          ...analyticsResponse.data,
          // Override with real Binance 24h data
          max_price: tickerResponse.data.high_price,
          min_price: tickerResponse.data.low_price,
          latest_price: tickerResponse.data.last_price,
          price_change: tickerResponse.data.price_change,
          price_change_percent: tickerResponse.data.price_change_percent,
          total_volume: tickerResponse.data.volume,
          open_price: tickerResponse.data.open_price,
        };

        setAnalytics(mergedAnalytics);
        setError(null);
      }
    } catch (err) {
      console.error("Error fetching analytics:", err);
    }
  }, [selectedSymbol]);

  // Fetch alerts
  const fetchAlerts = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/alerts/`);

      if (response.data?.alerts) {
        setAlerts(response.data.alerts);
      }
    } catch (err) {
      console.error("Error fetching alerts:", err);
    }
  }, []);

  // WebSocket connection
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const ws = new WebSocket(`ws://localhost:8000/ws/updates`);

      ws.onopen = () => {
        console.log("WebSocket connected");
        setWsConnected(true);
        setError(null);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.symbol === selectedSymbol) {
            // If we have a LIVE CANDLE update, update the last candle in real-time!
            if (data.live_candle) {
              setTicks((prevTicks) => {
                if (prevTicks.length === 0) return prevTicks;

                const liveCandle = data.live_candle;
                const lastCandle = prevTicks[prevTicks.length - 1];

                // Normalize timestamps for comparison
                const lastCandleTime =
                  lastCandle.time ||
                  new Date(lastCandle.timestamp * 1000).toISOString();
                const liveCandleTime = liveCandle.time;

                // Update last candle if same time period
                if (lastCandleTime === liveCandleTime) {
                  // IN-PLACE UPDATE - More efficient, less jumping!
                  const normalizedCandle = {
                    ...liveCandle,
                    timestamp: liveCandle.time
                      ? new Date(liveCandle.time).getTime() / 1000
                      : liveCandle.timestamp,
                    is_live: true,
                  };

                  // Only update if values actually changed (prevents unnecessary re-renders)
                  if (
                    lastCandle.high !== normalizedCandle.high ||
                    lastCandle.low !== normalizedCandle.low ||
                    lastCandle.close !== normalizedCandle.close
                  ) {
                    // Create shallow copy and update only last element
                    const updatedTicks = prevTicks.slice();
                    updatedTicks[updatedTicks.length - 1] = normalizedCandle;
                    return updatedTicks;
                  }
                  return prevTicks; // No change, return same reference
                } else {
                  // New candle period started - add it
                  return [
                    ...prevTicks.slice(-499), // Keep last 499
                    {
                      ...liveCandle,
                      timestamp: liveCandle.time
                        ? new Date(liveCandle.time).getTime() / 1000
                        : liveCandle.timestamp,
                      is_live: true,
                    },
                  ];
                }
              });
            }
          }
        } catch (err) {
          console.error("Error parsing WebSocket message:", err);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setWsConnected(false);
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setWsConnected(false);

        // Auto-reconnect after 5 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log("Attempting to reconnect...");
          connectWebSocket();
        }, 5000);
      };

      wsRef.current = ws;
    } catch (err) {
      console.error("Error connecting WebSocket:", err);
      setWsConnected(false);
    }
  }, [selectedSymbol]);

  // Initial data fetch AND refetch when symbol changes
  useEffect(() => {
    console.log(
      `🔄 Symbol or data fetch changed, fetching data for ${selectedSymbol}`
    );
    fetchData();
    fetchAnalytics();
    fetchAlerts();
  }, [fetchData, fetchAnalytics, fetchAlerts, selectedSymbol]); // Added selectedSymbol dependency

  // Polling intervals - SIGNIFICANTLY REDUCE frequency to avoid overwriting live updates
  useEffect(() => {
    // Only fetch historical data very occasionally
    // WebSocket handles all real-time updates, no need for frequent polling
    const dataInterval = setInterval(fetchData, 60000); // Only every 60 seconds (was 10s)
    const analyticsInterval = setInterval(fetchAnalytics, ANALYTICS_INTERVAL);
    const alertsInterval = setInterval(fetchAlerts, ALERTS_INTERVAL);

    return () => {
      clearInterval(dataInterval);
      clearInterval(analyticsInterval);
      clearInterval(alertsInterval);
    };
  }, [fetchData, fetchAnalytics, fetchAlerts]);

  // WebSocket connection
  useEffect(() => {
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connectWebSocket]);

  return {
    ticks,
    analytics,
    alerts,
    selectedSymbol,
    setSelectedSymbol,
    loading,
    error,
    wsConnected,
    fetchData, // Expose fetchData for timeframe changes
  };
};
