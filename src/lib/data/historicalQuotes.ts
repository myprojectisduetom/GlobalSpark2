export interface HistoricalQuote {
  origin: string;
  destination: string;
  commodity: string;
  amount: number;
  transitDays: number;
}

export const HISTORICAL_QUOTES: HistoricalQuote[] = [
  {
    origin: 'Shanghai',
    destination: 'Hamburg',
    commodity: 'Sensitive Electronics',
    amount: 1800,
    transitDays: 25
  },

  {
    origin: 'Shanghai',
    destination: 'Hamburg',
    commodity: 'Electronics',
    amount: 1950,
    transitDays: 23
  },

  {
    origin: 'Nhava Sheva',
    destination: 'Rotterdam',
    commodity: 'Hazardous Chemical Reagents',
    amount: 3200,
    transitDays: 28
  },

  {
    origin: 'Busan',
    destination: 'Los Angeles',
    commodity: 'Auto Parts',
    amount: 1200,
    transitDays: 18
  },

  {
    origin: 'Singapore',
    destination: 'London',
    commodity: 'Pharmaceutical Vaccines',
    amount: 4800,
    transitDays: 5
  },

  {
    origin: 'Melbourne',
    destination: 'Jebel Ali',
    commodity: 'Fresh Peaches',
    amount: 2600,
    transitDays: 16
  }
];