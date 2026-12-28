const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please enter your name'],
        trim: true,
        maxlength: [60, 'Your name can have at most 60 characters']
    },
    email: {
        type: String,
        required: [true, 'Please enter your email'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please enter a password'],
        minlength: [6, 'Your password needs at least 6 characters'],
        maxlength: [72, 'Your password can have at most 72 characters'],
        select: false // left out of every query unless it is asked for
    },
    avatar: String
}, {
    timestamps: true
});

// Only a hash of the password is ever stored.
userSchema.pre('save', async function() {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
});

userSchema.statics.findByCredentials = async function(email, password) {
    const user = await this.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(String(password), user.password))) {
        return null;
    }
    return user;
};

module.exports = mongoose.model('User', userSchema);
