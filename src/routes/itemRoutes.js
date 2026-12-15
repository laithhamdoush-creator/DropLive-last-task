const express = require('express');
const router = express.Router();
const {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const upload = require('../middlewares/upload');

router.get('/', getItems);
router.get('/:id', getItem);
router.post('/', upload.single('file'), createItem);
router.put('/:id', upload.single('file'), updateItem);
router.delete('/:id', deleteItem);

module.exports = router;
