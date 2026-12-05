import HttpClient from "@/shared/api/http";
import { devLog } from '@/shared/utils/logger';

export const GET_Product_Details = "ProductDetails/GetCategories";
export const SET_ATTRIBUTES = "RemoveAttributes/GetCategories";
export const REMOVE_ATTRIBUTES = "SetAttributes/GetCategories";
export const TOGGLE_LOADING = "ProductDetails/ToggleLoading";

export const GetProductDetails: any = (payload:any) => {
    return async (dispatch: any) => {
        try {
            let data :any={}

            dispatch({ type: TOGGLE_LOADING, payload: true });
            let httpClient: HttpClient = new HttpClient();
            // httpClient.Get(`product/ProductDetails/${payload.item.id}/${payload.item.slug}`)?.then((res: any) => {


            //     dispatch({ type: TOGGLE_LOADING, payload: false });
            //     dispatch({ type: GET_Product_Details ,payload:res});

            // })
            // .catch((err) => {
            //     dispatch({ type: TOGGLE_LOADING, payload: false });
            //         console.error("err",err)
            //     })


/**************************************(1)*****************************************/
                await httpClient.Get(`product/ViewProductDetails/${payload.item.id}`)?.then((res: any) => {
                data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })



                                  
/**************************************(2)*****************************************/

                await httpClient.Get(`product/GetProductVariationDetails/${payload.item.id}`)?.then((res: any) => {
                    data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })



                                  
/**************************************(3)*****************************************/

                await httpClient.Get(`product/GetProductRevieweDetails/${payload.item.id}`)?.then((res: any) => {
                   data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })


/**************************************(4)*****************************************/

                await httpClient.Get(`product/GetProductLinksDetails/${payload.item.id}`)?.then((res: any) => {
                   data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })



/**************************************(5)*****************************************/

                    
                await httpClient.Get(`product/GetProductAttributeDetails/${payload.item.id}`)?.then((res: any) => {
                    data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })
                    

/**************************************(6)*****************************************/

                    
                await httpClient.Get(`product/GetProductCategoryDetails/${payload.item.id}`)?.then((res: any) => {
                    data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })



/**************************************(7)*****************************************/

                    
                await httpClient.Get(`product/GetProductOptionsDetails/${payload.item.id}`)?.then((res: any) => {
                    data={...data,...res}
                })
                .catch((err) => {
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                        devLog("err",err)
                    })

                    
                    dispatch({ type: TOGGLE_LOADING, payload: false });
                    dispatch({ type: GET_Product_Details ,payload:data});

        } catch (error) {
            dispatch({ type: TOGGLE_LOADING, payload: false });
            devLog(error);
        }
    };
};
