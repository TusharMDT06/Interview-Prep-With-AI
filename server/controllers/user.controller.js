import User from '../models/usermodel.js';

export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // Ensure credit is initialized
        if (!user.credit || user.credit === undefined) {
            user.credit = 100;
            await user.save();
        }
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ message: `Error fetching user ${error}` });
    }
}

export const addCredits = async (req, res) => {
    try {
        const userId = req.userId;
        const { amount } = req.body;
        
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid credit amount' });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $inc: { credit: amount } },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({ message: `Added ${amount} credits`, user });
    } catch (error) {
        return res.status(500).json({ message: `Error adding credits: ${error}` });
    }
}

export const setCredits = async (req, res) => {
    try {
        const userId = req.userId;
        const { amount } = req.body;
        
        if (amount === undefined || amount < 0) {
            return res.status(400).json({ message: 'Invalid credit amount' });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { credit: amount },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({ message: `Credits set to ${amount}`, user });
    } catch (error) {
        return res.status(500).json({ message: `Error setting credits: ${error}` });
    }
}