import {GetEventDetails} from '@/shared/api/apiInvokerController';
import HttpClient from '@/shared/api/http';
import {SetHomeBanner} from '@/shared/store/actions/MediaManagerActions';
import {setColors} from '@/shared/store/actions/ColorsActions';
import {CultureId} from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

export const START_LOADING = 'Events/setStartLoading';
export const STOP_LOADING = 'Events/setStopLoading';
export const GET_ALL_EVENTS = 'Events/getAllEvents';
export const GET_EVENT_DETAILS = 'Events/getEventDetails';
export const GET_ALL_EVENTS_DAYS_AGENDA = 'Events/getEventOccurrenceDaysAgenda';
export const GET_MAIN_SPEAKERS = 'Events/getMainSpeakers';
export const GET_ALL_ATTACHMENT = 'Events/getEventOccurrenceAttachment';
export const GET_LOCATIONS = 'Events/getLocations';
export const GET_EVENT_OCCURANCE_BY_DATE = 'Events/getEventOccuranceByDate';
export const GET_ALL_ATTENDEES = 'Events/getEventOccurrenceAttendees';
export const GET_EVENT_PROVIDERS = 'Events/getEventProviders';
export const GET_MY_EVENTS = 'Events/getMyEvents';
export const START_ALL_DATA_LOADER = 'Events/startAllDataLoader';
export const STOP_ALL_DATA_LOADER = 'Events/stopAllDataLoader';
export const GET_CATEGORIES_BY_TYPE_ID = 'Events/getCategoriesByTypeId';

export const getMainSpeakers: any = (payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: START_LOADING});
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(`MainSpeakers/GetAll/${payload}`)
        ?.then((res: any) => {
          dispatch({type: GET_MAIN_SPEAKERS, payload: res});
          dispatch({type: STOP_LOADING});
        })
        .catch((err: any) => {
          dispatch({type: STOP_LOADING});
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get All Events error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};

export const getEventOccurrenceDaysAgenda: any = (payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: START_LOADING});
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Post('EventOccurrenceDaysAgenda/GetAll', payload)
        ?.then((res: any) => {
          dispatch({type: GET_ALL_EVENTS_DAYS_AGENDA, payload: res});
          dispatch({type: STOP_LOADING});
        })
        .catch((err: any) => {
          dispatch({type: STOP_LOADING});
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get All Events error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};

export const setEventDetails: any = (payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: START_LOADING});
      dispatch({type: GET_EVENT_DETAILS, payload: payload});
      dispatch({type: STOP_LOADING});
    } catch (error) {
      devLog('Get All Events error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};

export const getEventOccurrenceAttachment: any = (payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: START_LOADING});
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(`EventOccurrenceAttachment/GetAll/${payload}`)
        ?.then((res: any) => {
          dispatch({type: GET_ALL_ATTACHMENT, payload: res});
          dispatch({type: STOP_LOADING});
        })
        .catch((err: any) => {
          dispatch({type: STOP_LOADING});
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get All Events error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};

export const getCategoriesByTypeId: any = (payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: START_LOADING});
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(`CategoriesApi/GetCategoriesByTypeId/11/${CultureId}`)
        ?.then((res: any) => {
          devLog(res, 'res GetCategoriesByTypeId ###########');

          dispatch({type: GET_CATEGORIES_BY_TYPE_ID, payload: res});
          dispatch({type: STOP_LOADING});
        })
        .catch((err: any) => {
          dispatch({type: STOP_LOADING});
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get All Events error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};

export const getAllEventData: any = (OccurrenceId: number, Colors: {}) => {
  return async (dispatch: any, getState: any) => {
    try {
      if (!OccurrenceId) {
        OccurrenceId = 1;
      }
      dispatch({type: START_ALL_DATA_LOADER});

      let eventDetails: any = await GetEventDetails(OccurrenceId);

      const promises = [
        dispatch(setEventDetails(eventDetails)),
        dispatch(getEventOccurrenceAttachment(OccurrenceId)),
        dispatch(getMainSpeakers(OccurrenceId)),
        // dispatch(getLocations()), //
        // dispatch(getEventOccurrenceAttendees(OccurrenceId)),
      ];

      await Promise.all(promises); // Wait for all API calls to complete
      // dispatch(
      //   getEventOccurrenceDaysAgenda({
      //     eventOccurrenceDayId:
      //       eventDetails?.eventOccurrence?.eventOccurrenceDays[0]
      //         ?.eventOccurrenceDayId,
      //     eventOccurrenceId:
      //       eventDetails?.eventOccurrence?.eventOccurrenceDays[0]
      //         ?.eventOccurrenceId,
      //     // categoryId:
      //   }),
      // );

      dispatch(SetHomeBanner(eventDetails?.eventTheme?.bannerTheme));

      let updatedColors = {
        ...Colors,
        primary: `${eventDetails.eventTheme.mainColor}`,
        secondary: `${eventDetails.eventTheme.secondaryColor}`,
      };

      dispatch(setColors(updatedColors));
      dispatch({type: STOP_ALL_DATA_LOADER});
    } catch (error) {
      dispatch({type: STOP_ALL_DATA_LOADER});

      dispatch({type: STOP_LOADING});
    }
  };
};
