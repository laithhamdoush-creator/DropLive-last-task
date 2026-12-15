const Item = require('../models/Item');
const cloudinary = require('../config/cloudinary');
const { getIO } = require('../config/socket');
const { getRandomQuote } = require('../services/integrationService');

// so we don't need try/catch in every controller
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// send the file (in memory) to Cloudinary
const uploadToCloudinary = (file) => {
  const dataUri = 'data:' + file.mimetype + ';base64,' + file.buffer.toString('base64');
  return cloudinary.uploader.upload(dataUri, { folder: 'droplive' });
};

// GET /api/items
const getItems = asyncHandler(async (req, res) => {
  const items = await Item.find().sort({ createdAt: -1 });
  res.json({ success: true, count: items.length, items });
});

// GET /api/items/:id
const getItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }

  res.json({ success: true, item });
});

// POST /api/items  (form-data: title, description, file)
const createItem = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title || !title.trim()) {
    res.status(400);
    throw new Error('Title is required');
  }
  if (!req.file) {
    res.status(400);
    throw new Error('Please choose an image (field name: file)');
  }

  const result = await uploadToCloudinary(req.file);
  const quote = await getRandomQuote();

  let item;
  try {
    item = await Item.create({
      title,
      description,
      fileUrl: result.secure_url,
      publicId: result.public_id,
      extraData: quote,
    });
  } catch (error) {
    // the record was not saved, so remove the uploaded file
    await cloudinary.uploader.destroy(result.public_id).catch(() => {});
    throw error;
  }

  getIO().emit('item_created', item);

  res.status(201).json({ success: true, item });
});

// PUT /api/items/:id  (title, description and/or a new file)
const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }

  const { title, description } = req.body;

  if (title !== undefined) {
    if (!title.trim()) {
      res.status(400);
      throw new Error('Title cannot be empty');
    }
    item.title = title;
  }
  if (description !== undefined) item.description = description;

  let oldPublicId = null;
  let newPublicId = null;

  if (req.file) {
    const result = await uploadToCloudinary(req.file);
    oldPublicId = item.publicId;
    newPublicId = result.public_id;
    item.fileUrl = result.secure_url;
    item.publicId = result.public_id;
  }

  try {
    await item.save();
  } catch (error) {
    // save failed, remove the new file we just uploaded
    if (newPublicId) await cloudinary.uploader.destroy(newPublicId).catch(() => {});
    throw error;
  }

  // delete the old file only after everything worked
  if (oldPublicId) {
    await cloudinary.uploader.destroy(oldPublicId);
  }

  getIO().emit('item_updated', item);

  res.json({ success: true, item });
});

// DELETE /api/items/:id
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }

  // delete the file from Cloudinary first, then the record
  await cloudinary.uploader.destroy(item.publicId);
  await item.deleteOne();

  getIO().emit('item_deleted', { id: item._id });

  res.json({ success: true, message: 'Item deleted successfully' });
});

module.exports = { getItems, getItem, createItem, updateItem, deleteItem };
