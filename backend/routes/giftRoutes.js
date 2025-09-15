const express = require('express');
const router = express.Router();
const {
    getGifts,
    createGift,
    getPendingGifts,
    approveGift,
} = require('../controllers/giftController');
const { protect, purchase, admin } = require('../middleware/authMiddleware');

router.route('/').get(protect, getGifts).post(protect, createGift);
router.get('/pending', protect, purchase, getPendingGifts);
router.put('/:id/approve', protect, purchase, approveGift);

module.exports = router;