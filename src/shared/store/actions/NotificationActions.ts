import HttpClient from '@/shared/api/http';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';

export const START_LOADING = 'Notification/START_LOADING';
export const STOP_LOADING = 'Notification/STOP_LOADING';
export const GET_NOTIFICATIONS = 'GET_NOTIFICATIONS/GetNotifications';
export const GET_NOTIFICATIONS_COUNTS =
  'GET_NOTIFICATIONS_COUNTS/getNotificationCount';
export const REMOVE_NOTIFICATIONS = 'REMOVE_NOTIFICATIONS/removeNotifications';
export const RECIVE_NOTIFICATION = 'RECIVE_NOTIFICATION/reciveNotification';



export const GetNotifications: any = (pageNumber: any) => {
  return async (dispatch: any, getState: any) => {
    try {
      const currentState: SystemReducerStatesType = getState();
      // // console.log(pageNumber, 'P..NNN');

      if (
        pageNumber === 0 ||
        currentState.Notification.notification.length > (pageNumber - 1) * 20
      ) {
        dispatch({type: START_LOADING});
        let Client: HttpClient = new HttpClient();
        Client.Post('Notification/GetNotificationsForWeb', {
          pagination: {
            start: pageNumber,
            number: 20,
          },
          search: {
            predicateObject: {
              Type: 'PushNotification',
            },
          },
          sort: {},
        })
          ?.then(async (res: any) => {
            dispatch({type: GET_NOTIFICATIONS, payload: res.data});
            dispatch(getNotificationCount());
            dispatch({type: STOP_LOADING});
          })
          .catch(error => {
            devLog('eska error', error);
            dispatch({type: STOP_LOADING});
          });
      }
    } catch (error) {
      devLog('error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};

export const getNotificationCount: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      // dispatch({type: START_LOADING});
      let Client: HttpClient = new HttpClient();
      Client.Get('Notification/UnreadUserNotificationCount/1')
        ?.then(async (res: any) => {
          dispatch({type: GET_NOTIFICATIONS_COUNTS, payload: res});
          // dispatch({type: STOP_LOADING});
        })
        .catch(error => {
          devLog('eska error', error);
          // dispatch({type: STOP_LOADING});
        });
    } catch (error) {
      devLog('error', error);
      // dispatch({type: STOP_LOADING});
    }
  };
};

export const viewMobileNotification: any = (NewsLetterId: any) => {
  return async (dispatch: any) => {
    try {
      let Client: HttpClient = new HttpClient();
      Client.Post(`NewsLetter/ViewMobileNotification/${NewsLetterId}`, {})
        ?.then(async (res: any) => {})
        .catch(error => {
          devLog('eska error', error);
        });
    } catch (error) {
      devLog('error', error);
      // dispatch({type: STOP_LOADING});
    }
  };
};
