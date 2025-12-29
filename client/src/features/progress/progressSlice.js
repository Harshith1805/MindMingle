import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { progressAPI } from '../../services/api';

const initialState = {
    streak: { current: 0, longest: 0 },
    stats: { totalMoods: 0, totalExercises: 0, totalMessages: 0 },
    chartData: [],
    achievements: [],
    newAchievements: [],
    isLoading: false,
    isError: false,
    message: ''
};

// Get progress data
export const getProgress = createAsyncThunk(
    'progress/getProgress',
    async (_, thunkAPI) => {
        try {
            const response = await progressAPI.getProgress();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Update streak
export const updateStreak = createAsyncThunk(
    'progress/updateStreak',
    async (_, thunkAPI) => {
        try {
            const response = await progressAPI.updateStreak();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Complete exercise
export const completeExercise = createAsyncThunk(
    'progress/completeExercise',
    async (_, thunkAPI) => {
        try {
            const response = await progressAPI.completeExercise();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

const progressSlice = createSlice({
    name: 'progress',
    initialState,
    reducers: {
        clearNewAchievements: (state) => {
            state.newAchievements = [];
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getProgress.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getProgress.fulfilled, (state, action) => {
                state.isLoading = false;
                state.streak = action.payload.streak;
                state.stats = action.payload.stats;
                state.chartData = action.payload.chartData;
                state.achievements = action.payload.achievements;
            })
            .addCase(getProgress.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateStreak.fulfilled, (state, action) => {
                state.streak = action.payload.streak;
                state.newAchievements = action.payload.newAchievements || [];
            })
            .addCase(completeExercise.fulfilled, (state, action) => {
                state.stats.totalExercises = action.payload.totalExercises;
            });
    }
});

export const { clearNewAchievements } = progressSlice.actions;
export default progressSlice.reducer;
