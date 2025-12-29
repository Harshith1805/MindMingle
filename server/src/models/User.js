const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    passwordHash: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    username: {
        type: String,
        required: [true, 'Username is required'],
        trim: true,
        minlength: [2, 'Username must be at least 2 characters'],
        maxlength: [50, 'Username cannot exceed 50 characters']
    },
    avatar: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    preferences: {
        reminders: {
            type: Boolean,
            default: true
        },
        theme: {
            type: String,
            enum: ['light', 'dark'],
            default: 'light'
        }
    },
    // Streak tracking
    streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastActivityDate: { type: Date, default: null }
    },
    // Achievements/Badges
    achievements: [{
        id: String,
        unlockedAt: { type: Date, default: Date.now }
    }],
    // Stats counters
    stats: {
        totalMoods: { type: Number, default: 0 },
        totalExercises: { type: Number, default: 0 },
        totalMessages: { type: Number, default: 0 }
    },
    // Goals
    goals: {
        daily: {
            moods: { target: { type: Number, default: 1 }, current: { type: Number, default: 0 } },
            exercises: { target: { type: Number, default: 1 }, current: { type: Number, default: 0 } }
        },
        weekly: {
            moods: { target: { type: Number, default: 5 }, current: { type: Number, default: 0 } },
            exercises: { target: { type: Number, default: 3 }, current: { type: Number, default: 0 } }
        },
        lastReset: { type: Date, default: Date.now }
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('passwordHash')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.passwordHash;
    return user;
};

module.exports = mongoose.model('User', userSchema);
