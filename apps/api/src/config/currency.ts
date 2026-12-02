// Legal spend amounts are stored as integer hundredths. Keep this list to currencies
// whose accounting minor unit is 1/100 so display and aggregation remain unambiguous.
export const SUPPORTED_SPEND_CURRENCIES = ["AUD","BDT","CAD","CHF","CNY","EUR","GBP","HKD","INR","MYR","NZD","PKR","SAR","SGD","THB","USD"] as const;
