/**
 * Extension point for TD-01 (test-data strategy is not decided yet).
 * Implement one of: UiTestData (drives the app UI), ApiTestData (seed endpoint), DbTestData.
 * Specs only depend on this interface, so swapping strategies needs no spec changes.
 */
export interface TestDataProvider {
  setProductQuantity(productId: string, quantityOnHand: number): Promise<void>;
  setCommittedQuantity(productId: string, committed: number): Promise<void>;
  setProductPrice(productId: string, priceLevelId: number, price: number): Promise<void>;
  scheduleSale(productId: string, salePrice: number, start: Date, end: Date): Promise<void>;
  deactivateProduct(productId: string): Promise<void>;
  seedProducts(count: number): Promise<void>;
}

const notDecided = (): never => {
  throw new Error('TD-01: test-data strategy not implemented yet. Provide a TestDataProvider in src/testdata.');
};

export class UnimplementedTestData implements TestDataProvider {
  setProductQuantity = async (): Promise<void> => notDecided();
  setCommittedQuantity = async (): Promise<void> => notDecided();
  setProductPrice = async (): Promise<void> => notDecided();
  scheduleSale = async (): Promise<void> => notDecided();
  deactivateProduct = async (): Promise<void> => notDecided();
  seedProducts = async (): Promise<void> => notDecided();
}
