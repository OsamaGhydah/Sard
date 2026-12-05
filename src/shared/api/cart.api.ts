import HttpClient from '@/shared/api/http';

export type AddToCartSingleProductPayload = {
  CartType: number;
  ProductId: number | string;
  Quantity: number;
  ReferenceId?: string;
  additionalDetails?: string;
};

export type UpdateCartInfoPayload = {
  productId: number | string;
  quantity: number;
  cartType: number;
  AdditionalInfo?: string;
  cartId?: number | string;
  ReferenceId?: string;
};

export const deactivateAllCartsApi = async (): Promise<any> => {
  const client: HttpClient = new HttpClient();
  return client.Post('cart/deactivate-all-carts', {});
};

export const reactivateCartApi = async (cartId: any): Promise<any> => {
  const client: HttpClient = new HttpClient();
  return client.Post('cart/reactivate-cart', +cartId);
};

export const addToCartSingleProductApi = async (
  payload: AddToCartSingleProductPayload,
): Promise<any> => {
  const client: HttpClient = new HttpClient();
  return client.Post('carts/AddToCartSingleProduct', payload);
};

export const getCartByCartId = async (cartId: any) => {
  const client = new HttpClient();

  return client.Post(`cart/GetCartDetailsByCartId`, {
    cartId,
    cartType: 1,
  });
};

export const updateCartInfoApi = async (
  payload: UpdateCartInfoPayload,
): Promise<any> => {
  const client: HttpClient = new HttpClient();
  return client.Post('cart/update-cart-info', payload);
};

export const calculateQuotationApi = async (payload: any): Promise<any> => {
  const client: HttpClient = new HttpClient();
  return client.Post('Integrations/CalculateQoutation', payload);
};

export const getCartDetailsByReferenceId = async (
  referenceId: string,
): Promise<any> => {
  const client: HttpClient = new HttpClient();
  return client.Post('cart/GetCartDetailsByReferenceId', {
    ReferenceId: referenceId,
  });
};
