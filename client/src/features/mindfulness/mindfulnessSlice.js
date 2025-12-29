import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { exercisesAPI } from '../../services/api';

const initialState = {
    exercises: [],
    selectedExercise: null,
    filters: {
        type: 'all',
        level: 'all',
        category: 'all',
        search: ''
    },
    isLoading: false,
    isError: false,
    message: ''
};

// Get all exercises
export const getExercises = createAsyncThunk(
    'mindfulness/getAll',
    async (params, thunkAPI) => {
        try {
            const response = await exercisesAPI.getAll(params);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get single exercise
export const getExercise = createAsyncThunk(
    'mindfulness/getById',
    async (id, thunkAPI) => {
        try {
            const response = await exercisesAPI.getById(id);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Seed exercises
export const seedExercises = createAsyncThunk(
    'mindfulness/seed',
    async (_, thunkAPI) => {
        try {
            const response = await exercisesAPI.seed();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

const mindfulnessSlice = createSlice({
    name: 'mindfulness',
    initialState,
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearSelectedExercise: (state) => {
            state.selectedExercise = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get exercises
            .addCase(getExercises.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getExercises.fulfilled, (state, action) => {
                state.isLoading = false;
                state.exercises = action.payload;
            })
            .addCase(getExercises.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Get single exercise
            .addCase(getExercise.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getExercise.fulfilled, (state, action) => {
                state.isLoading = false;
                state.selectedExercise = action.payload;
            })
            .addCase(getExercise.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    }
});

export const { setFilters, clearSelectedExercise } = mindfulnessSlice.actions;
export default mindfulnessSlice.reducer;
