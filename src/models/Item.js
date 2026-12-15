const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be more than 500 characters'],
      default: '',
    },
    // secure_url from Cloudinary
    fileUrl: {
      type: String,
      required: true,
    },
    // public_id from Cloudinary, needed to delete the file later
    publicId: {
      type: String,
      required: true,
    },
    // result of the external API (a random quote)
    extraData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
