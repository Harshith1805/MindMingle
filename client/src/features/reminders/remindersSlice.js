import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { remindersAPI } from '../../services/api';

const initialState = {
    reminders: [],
    isLoading: false,
    isError: false,
    message: ''
};

// Get reminders
export const getReminders = createAsyncThunk(
    'reminders/getAll',
    async (_, thunkAPI) => {
        try {
            const response = await remindersAPI.getAll();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Create reminder
export const createReminder = createAsyncThunk(
    'reminders/create',
    async (reminderData, thunkAPI) => {
        try {
            const response = await remindersAPI.create(reminderData);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Update reminder
export const updateReminder = createAsyncThunk(
    'reminders/update',
    async ({ id, data }, thunkAPI) => {
        try {
            const response = await remindersAPI.update(id, data);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Delete reminder
export const deleteReminder = createAsyncThunk(
    'reminders/delete',
    async (id, thunkAPI) => {
        try {
            await remindersAPI.delete(id);
            return id;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

const remindersSlice = createSlice({
    name: 'reminders',
    initialState,
    reducers: {
        resetReminders: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.message = '';
        }
    },
    extraReducers: (builder) => {
        builder
            // Get reminders
            .addCase(getReminders.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getReminders.fulfilled, (state, action) => {
                state.isLoading = false;
                state.reminders = action.payload;
            })
            .addCase(getReminders.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Create reminder
            .addCase(createReminder.fulfilled, (state, action) => {
                state.reminders.push(action.payload);
            })
            // Update reminder
            .addCase(updateReminder.fulfilled, (state, action) => {
                const index = state.reminders.findIndex(r => r._id === action.payload._id);
                if (index !== -1) {
                    state.reminders[index] = action.payload;
                }
            })
            // Delete reminder
            .addCase(deleteReminder.fulfilled, (state, action) => {
                state.reminders = state.reminders.filter(r => r._id !== action.payload);
            });
    }
});

export const { resetReminders } = remindersSlice.actions;
export default remindersSlice.reducer;
