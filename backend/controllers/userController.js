const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

/**
 * @desc    Register a new user (pending approval)
 * @route   POST /api/users/register
 * @access  Public
 */
const registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    try {
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            username,
            email,
            password: password,
            isApproved: false,
        });

        if (user) {
            res.status(201).json({ message: 'Registration successful! Please wait for admin approval.' });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error during registration.' });
    }
};

/**
 * @desc    Authenticate (login) a user
 * @route   POST /api/users/login
 * @access  Public
 */
const loginUser = async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });

        if (user && password === user.password) {
            if (!user.isApproved) {
                return res.status(401).json({ message: 'Your account is pending admin approval.' });
            }
            
            res.json({
                _id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error during login.' });
    }
};

/**
 * @desc    Get current user's data
 * @route   GET /api/users/me
 * @access  Private
 */
const getMe = async (req, res) => {
    res.status(200).json(req.user);
};

// --- ADMIN-ONLY CONTROLLERS ---

/**
 * @desc    Get all users (for Admin)
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({});
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Could not fetch users.' });
    }
};

/**
 * @desc    Add a new user (by Admin)
 * @route   POST /api/users
 * @access  Private/Admin
 */
const addUser = async (req, res) => {
    const { username, email, password, role } = req.body;
    
    if (!username || !email || !password || !role) {
        return res.status(400).json({ message: 'Please provide all fields' });
    }
    
    try {
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({ message: 'User with that username or email already exists' });
        }

        const user = await User.create({
            username,
            email,
            password: password,
            role,
            isApproved: true,
        });

        if (user) {
            res.status(201).json(user);
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error while adding user.' });
    }
};

/**
 * @desc    Delete a user (by Admin)
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        if (user.role === 'admin') {
             return res.status(400).json({ message: 'Cannot delete an admin account' });
        }

        await user.deleteOne();
        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: 'Server error while deleting user.' });
    }
};

/**
 * @desc    Approve a user (by Admin)
 * @route   PUT /api/users/:id/approve
 * @access  Private/Admin
 */
const approveUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isApproved = true;
        const updatedUser = await user.save();

        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: 'Server error while trying to approve user.' });
    }
};

/**
 * @desc    Update a user's role (by Admin)
 * @route   PUT /api/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Cannot change the role of an admin account.' });
        }

        user.role = role;
        const updatedUser = await user.save();

        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: 'Server error while updating user role.' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    getAllUsers,
    addUser,
    deleteUser,
    approveUser,
    updateUserRole,
};