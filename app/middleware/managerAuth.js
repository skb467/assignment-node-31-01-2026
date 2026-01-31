const jwt = require('jsonwebtoken');

const ManagerAuth = async (req, res, next) => {
  const token = req.cookies?.accessToken;

  if (!token) {
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'manager') {
      return res.redirect('/login');
    }

    req.manager = decoded;
    next();
  } catch (err) {
    return res.redirect('/login');
  }
};

module.exports = ManagerAuth;