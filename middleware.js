const jwt = require("jsonwebtoken")
const { JWT_SECRET } = require("./config")

function authMiddleware(req,res,next){

    const token = req.headers.token

    let decoded
    try {
        decoded = jwt.verify(token , JWT_SECRET)
    } catch (e) {
        res.status(403).json({
            message: "Token was incorrect"
        })
        return
    }

    const userId = decoded.userId
    if (userId){
        req.userId = userId
        next()
    } else {
        res.status(403).json({
            message: "Token was incorrect"
        })
    }






}

module.exports = {
    authMiddleware: authMiddleware
}