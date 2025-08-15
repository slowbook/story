const jwt = require('jsonwebtoken');

async function middleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.id = decoded.id;
        next(); 
    } catch (error) {
        console.error("Token verification failed:", error);
        return res.status(403).json({ message: 'Forbidden' });
    }
}

module.exports = {
    middleware
};