const Gift = require('../models/giftModel');
const User = require('../models/userModel');

// @desc    Get user's gifts
// @route   GET /api/gifts
// @access  Private
const getGifts = async (req, res) => {
    const gifts = await Gift.find({ user: req.user.id });
    res.status(200).json(gifts);
};

// @desc    Create new gift request
// @route   POST /api/gifts
// @access  Private
const createGift = async (req, res) => {
    const { gift_name, festival } = req.body;
    if (!gift_name || !festival) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    const gift = await Gift.create({
        gift_name,
        festival,
        user: req.user.id,
        ordered_by: req.user.username,
    });
    res.status(201).json(gift);
};

// @desc    Get all pending gifts
// @route   GET /api/gifts/pending
// @access  Private/Purchase
const getPendingGifts = async (req, res) => {
    // Fetch all gifts, then separate them
    const allGifts = await Gift.find({});
    const pending = allGifts.filter(g => g.status === 'Pending Approval');
    const approved = allGifts.filter(g => g.status === 'Approved - Order Placed');
    res.status(200).json({ pending, approved });
};

// @desc    Approve a gift
// @route   PUT /api/gifts/:id/approve
// @access  Private/Purchase
const approveGift = async (req, res) => {
    const gift = await Gift.findById(req.params.id);

    if (!gift) {
        return res.status(404).json({ message: 'Gift not found' });
    }

    gift.status = 'Approved - Order Placed';
    const updatedGift = await gift.save();
    res.status(200).json(updatedGift);
};


module.exports = {
    getGifts,
    createGift,
    getPendingGifts,
    approveGift,
};