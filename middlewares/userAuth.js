const isLoggedIn=(req,res,next)=>{
    if(!req.isAuthenticated()){
           return res.status(500).redirect("/api/user/login")
    }
    
    res.locals.currUser = req.user;
    res.locals.success = req.flash("success");

    
    next();
};


module.exports={
    isLoggedIn
}