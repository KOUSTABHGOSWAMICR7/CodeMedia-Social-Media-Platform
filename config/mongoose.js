const mongoose = require('mongoose');
const env = require('./environment');

module.exports.connect = async function() {
    await mongoose.connect(env.mongoUrl, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
};
