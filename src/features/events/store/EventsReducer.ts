import {createSlice} from '@reduxjs/toolkit';
import { GET_ALL_ATTACHMENT, GET_ALL_ATTENDEES, GET_ALL_EVENTS, GET_ALL_EVENTS_DAYS_AGENDA, GET_EVENT_DETAILS, GET_EVENT_OCCURANCE_BY_DATE, GET_EVENT_PROVIDERS, GET_LOCATIONS, GET_MAIN_SPEAKERS, GET_MY_EVENTS, START_LOADING, STOP_LOADING, GET_CATEGORIES_BY_TYPE_ID } from '@/features/events/store/EventsActions';

// State Type
export type EventsReducerStateType = {
  allEvents: any;
  allDataLoading:boolean;
  myEvents: any;
  isloading: boolean;
  eventDetails: any;
  enableChat: boolean;
  eventOccurrenceDaysAgenda: any;
  mainSpeakers: any;
  eventOccurrenceAttachment: any;
  rooms: any;
  eventOccuranceByDate: any;
  allAttendees: any;
  eventProviders: any;
  categories: any;
};

// Initial State
const initState: EventsReducerStateType = {
  allEvents: null,
  myEvents: null,
  isloading: false,
  allDataLoading : false,
  eventDetails: null,
  eventOccurrenceDaysAgenda: null,
  mainSpeakers: null,
  eventOccurrenceAttachment: null,
  rooms: null,
  eventOccuranceByDate: null,
  allAttendees: null,
  eventProviders: [],
  categories: [],
  enableChat: false,

};

// Reducer
export const EventsReducer = createSlice({
  name: 'EventsReducerSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(START_LOADING, state => {
        state.isloading = true;
      })
      .addCase(STOP_LOADING, state => {
        state.isloading = false;
      })
      .addCase(GET_ALL_EVENTS, (state, action: any) => {
        state.allEvents = action && action.payload;
      })
      .addCase(GET_MY_EVENTS, (state, action: any) => {
        state.myEvents = action && action.payload;
      })
      .addCase(GET_EVENT_DETAILS, (state, action: any) => {
        state.eventDetails = action && action.payload;
        state.enableChat = action && action.payload.eventOccurrence.enableChat;
      })
      .addCase(GET_ALL_EVENTS_DAYS_AGENDA, (state, action: any) => {
        state.eventOccurrenceDaysAgenda = action && action.payload;
      })
      .addCase(GET_MAIN_SPEAKERS, (state, action: any) => {
        state.mainSpeakers = action && action.payload;
      })
      .addCase(GET_ALL_ATTACHMENT, (state, action: any) => {
        state.eventOccurrenceAttachment = action && action.payload;
      })
      .addCase(GET_LOCATIONS, (state, action: any) => {
        state.rooms = action && action.payload;
      })
      .addCase(GET_EVENT_OCCURANCE_BY_DATE, (state, action: any) => {
        state.eventOccuranceByDate = action && action.payload;
      })
      .addCase(GET_ALL_ATTENDEES, (state, action: any) => {
        state.allAttendees = action && action.payload;
      })
      .addCase(GET_EVENT_PROVIDERS, (state, action: any) => {
        state.eventProviders = action && action.payload;
      })
      .addCase(GET_CATEGORIES_BY_TYPE_ID, (state, action: any) => {
        state.categories = action && action.payload;
      });
  },
}).reducer;
