const jwt = require('jsonwebtoken');

const AuthCheck = async (req, res, next) => {
  const token =
    req.body?.token ||
    req.query?.token ||
    req.cookies?.accessToken ||
    req.headers['authorization']?.replace(/^Bearer\s/, '') ||
    req.headers['x-access-token'];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    // console.log(token)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    // console.log(req.user)
    next();
  } catch (error) {
    return res.status(400).json({ message: 'Invalid token.' });
  }
};

module.exports = AuthCheck;