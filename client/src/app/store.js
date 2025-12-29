import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import moodReducer from '../features/mood/moodSlice';
import mindfulnessReducer from '../features/mindfulness/mindfulnessSlice';
import peerSupportReducer from '../features/peerSupport/peerSupportSlice';
import remindersReducer from '../features/reminders/remindersSlice';
import themeReducer from '../features/theme/themeSlice';
import progressReducer from '../features/progress/progressSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        mood: moodReducer,
        mindfulness: mindfulnessReducer,
        peerSupport: peerSupportReducer,
        reminders: remindersReducer,
        theme: themeReducer,
        progress: progressReducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false
        })
});

export default store;
