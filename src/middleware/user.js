const jwt=require("jsonwebtoken");
const User=require("../models/user");
const userAuth= async(req,res,next)=>{
    try{
    const {token}=req.cookies;

    if(!token){
        res.status(401).json({message:"Invalid Token"})
    }
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    const {_id}=decoded;
    const user=await User.findById(_id);
    if(!user){
        res.status(401).json({message:"Invalid User"})
    }
    req.user=user;
    next();
}
catch(err){

  if (err.name === "TokenExpiredError" || msg === "jwt expired") {
    return res.status(401).json({ code: "TOKEN_EXPIRED", message: "Session expired, please login again" });
  }
    res.status(401).send(err.message);
}
}



module.exports={
    userAuth
};