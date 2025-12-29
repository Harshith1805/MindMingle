import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { peerAPI } from '../../services/api';

const initialState = {
    rooms: [],
    currentRoom: null,
    messages: [],
    anonId: null,
    isConnected: false,
    isLoading: false,
    isError: false,
    message: ''
};

// Get all rooms
export const getRooms = createAsyncThunk(
    'peerSupport/getRooms',
    async (_, thunkAPI) => {
        try {
            const response = await peerAPI.getRooms();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get room with messages
export const getRoom = createAsyncThunk(
    'peerSupport/getRoom',
    async (id, thunkAPI) => {
        try {
            const response = await peerAPI.getRoom(id);
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Seed rooms
export const seedRooms = createAsyncThunk(
    'peerSupport/seedRooms',
    async (_, thunkAPI) => {
        try {
            const response = await peerAPI.seedRooms();
            return response.data;
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

const peerSupportSlice = createSlice({
    name: 'peerSupport',
    initialState,
    reducers: {
        setAnonId: (state, action) => {
            state.anonId = action.payload;
        },
        setConnected: (state, action) => {
            state.isConnected = action.payload;
        },
        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },
        clearCurrentRoom: (state) => {
            state.currentRoom = null;
            state.messages = [];
        }
    },
    extraReducers: (builder) => {
        builder
            // Get rooms
            .addCase(getRooms.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getRooms.fulfilled, (state, action) => {
                state.isLoading = false;
                state.rooms = action.payload;
            })
            .addCase(getRooms.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Get room
            .addCase(getRoom.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getRoom.fulfilled, (state, action) => {
                state.isLoading = false;
                state.currentRoom = action.payload.room;
                state.messages = action.payload.messages;
            })
            .addCase(getRoom.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    }
});

export const { setAnonId, setConnected, addMessage, clearCurrentRoom } = peerSupportSlice.actions;
export default peerSupportSlice.reducer;
