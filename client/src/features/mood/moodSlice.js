import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { moodAPI } from '../../services/api';

const initialState = {
    moods: [],
    stats: null,
    pagination: null,
    isLoading: false,
    isError: false,
    message: ''
};

// Create mood entry
export const createMood = createAsyncThunk(
    'mood/create',
    async (moodData, thunkAPI) => {
        try {
            const response = await moodAPI.create(moodData);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get mood history
export const getMoods = createAsyncThunk(
    'mood/getAll',
    async (params, thunkAPI) => {
        try {
            const response = await moodAPI.getAll(params);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get mood statistics
export const getMoodStats = createAsyncThunk(
    'mood/getStats',
    async (days = 7, thunkAPI) => {
        try {
            const response = await moodAPI.getStats(days);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Delete mood
export const deleteMood = createAsyncThunk(
    'mood/delete',
    async (id, thunkAPI) => {
        try {
            await moodAPI.delete(id);
            return id;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Clear all moods
export const clearAllMoods = createAsyncThunk(
    'mood/clearAll',
    async (_, thunkAPI) => {
        try {
            const response = await moodAPI.clearAll();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

const moodSlice = createSlice({
    name: 'mood',
    initialState,
    reducers: {
        resetMood: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.message = '';
        }
    },
    extraReducers: (builder) => {
        builder
            // Create mood
            .addCase(createMood.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createMood.fulfilled, (state, action) => {
                state.isLoading = false;
                state.moods.unshift(action.payload);
            })
            .addCase(createMood.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Get moods
            .addCase(getMoods.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getMoods.fulfilled, (state, action) => {
                state.isLoading = false;
                state.moods = action.payload.moods;
                state.pagination = action.payload.pagination;
            })
            .addCase(getMoods.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Get stats
            .addCase(getMoodStats.fulfilled, (state, action) => {
                state.stats = action.payload;
            })
            // Delete mood
            .addCase(deleteMood.fulfilled, (state, action) => {
                state.moods = state.moods.filter(mood => mood._id !== action.payload);
            })
            // Clear all moods
            .addCase(clearAllMoods.fulfilled, (state) => {
                state.moods = [];
                state.stats = null;
            });
    }
});

export const { resetMood } = moodSlice.actions;
export default moodSlice.reducer;
