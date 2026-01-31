const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    // image: {
    //     type: String,
    //     default: ""
    // },
    image: [
        {
            url: String,
            public_id: String,
            filePath: String
        }
    ],
    isAdmin: {
        type: Boolean,
        default: false
    },
    is_verified: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    versionKey: false
})

const UserModel = mongoose.model('user', UserSchema)

module.exports = UserModel