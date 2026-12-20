export const CHRISTMAS_SALE = {
  enabled: true,
  percent: 20,
  code: 'KERST20',
  label: '20% kerstkorting',
  endDate: '31 dec',
} as const;

export function getDiscountedPrice(price: number): number {
  if (!CHRISTMAS_SALE.enabled || price <= 0) return price;
  return Math.round(price * (1 - CHRISTMAS_SALE.percent / 100) * 100) / 100;
}

export function getProductSalePrice(price: number, salePriceOverride?: number): number {
  if (!CHRISTMAS_SALE.enabled || price <= 0) return price;
  if (
    typeof salePriceOverride === 'number' &&
    Number.isFinite(salePriceOverride) &&
    salePriceOverride >= 0 &&
    salePriceOverride < price
  ) {
    return salePriceOverride;
  }
  return getDiscountedPrice(price);
}

export function formatEur(value: number): string {
  return value === 0 ? 'Gratis' : `€ ${value.toFixed(2).replace('.', ',')}`;
}
