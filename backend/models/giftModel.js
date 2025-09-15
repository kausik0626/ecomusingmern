const mongoose = require('mongoose');

const giftSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    ordered_by: {
        type: String,
        required: true,
    },
    gift_name: {
        type: String,
        required: [true, 'Please add a gift name/description'],
    },
    festival: {
        type: String,
        required: [true, 'Please add an occasion/festival'],
    },
    status: {
        type: String,
        required: true,
        enum: ['Pending Approval', 'Approved - Order Placed'],
        default: 'Pending Approval',
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('Gift', giftSchema);