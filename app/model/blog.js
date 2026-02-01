const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const BlogSchema = new Schema({
    blogTitle: {
        type: String,
        required: true
    },
    blogAuthor: {
        type: String,
        required: true,
    },
    blogAuthorId: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    blogDescription: {
        type: String,
        required: true
    },
    blogImage: [
        {
            url: String,
            public_id: String,
            filePath: String
        }
    ],
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    versionKey: false
})

const BlogModel = mongoose.model('blog', BlogSchema)

module.exports = BlogModel