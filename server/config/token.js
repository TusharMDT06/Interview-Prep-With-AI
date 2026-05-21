import jwt from 'jsonwebtoken';

const genToken = (userId) => {

    try {
        const token = jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: '7d'});
        
    } catch (error) {
        console.log('Error generating token:', error);
        
    }

    return token;
}

export default genToken;