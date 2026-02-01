require('dotenv').config()
const jwt = require('jsonwebtoken');

const AccessTokenCheck = async (req, res, next) => {
    const accessToken = req.cookies?.accessToken
    const refreshToken = req.cookies?.refreshToken

    if (accessToken && refreshToken) {
        const accessTokendecoded = jwt.verify(accessToken, process.env.JWT_SECRET);
        // console.log("access", accessTokendecoded)
        if (!accessTokendecoded) {
            console.log("can't verify access token")
            const refreshTokendecoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            const payload = {
                _id: refreshTokendecoded._id,
                name: refreshTokendecoded.name,
                email: refreshTokendecoded.email,
                phone: refreshTokendecoded.phone,
                role: refreshTokendecoded.role
            };
            const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10s' })
            res.cookie('accessToken', newAccessToken, {
                httpOnly: true,
                sameSite: 'Strict',
                secure: true,
                maxAge: 10 * 1000
            });
            // console.log(newAccessToken)
            console.log(res.cookies.accessToken)
        }
        return next()
    }

    if (!accessToken && refreshToken) {
        try {
            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            if (decoded) {
                const payload = {
                    _id: decoded._id,
                    name: decoded.name,
                    email: decoded.email,
                    phone: decoded.phone,
                    role: decoded.role
                };
                const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10s' })
                res.cookie('accessToken', newAccessToken, {
                    httpOnly: true,
                    sameSite: 'Strict',
                    secure: true,
                    maxAge: 10 * 1000
                });
                // console.log(newAccessToken)
                // console.log(res.cookies.accessToken)
                return next()
            }
            else {
                console.log("Can't verify refresh token")
            }

        } catch (err) {
            console.error('Refresh token verification failed:', err.message);
            return res.status(403).json({ message: 'Invalid or expired refresh token' });
        }
    }

    console.log("No token found");
    return res.status(401).json({ message: 'Authentication required' });
};

module.exports = AccessTokenCheck;