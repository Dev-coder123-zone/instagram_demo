const express = require("express");
//const {z} = require("zod")
const router = express.Router();
const path = require("path");
const {User} = require("../schema");
const passport = require("passport");
const {Post} = require("../models/userPostSchema");
const {Comment} = require("../models/userComment");
const {Status} = require("../models/userStatus");
const {StatusComment} = require("../models/userStatusComment");
const {Collection} = require("../models/userCollections")
const {isLoggedIn} = require("../middlewares/userAuth");
const {Follow} = require("../models/followingModel");
const multer = require("multer");
const {storage} = require("../cloudConfig");

const upload = multer({
    storage,
    limits:{fileSize:20*1024*1024},// 20mb
    fileFilter:function(req,file,cb){
        if(file.mimetype === "image/jpeg" || file.mimetype === "image/png" || file.mimetype === "image/jpg" || file.mimetype === "image/gif" || file.mimetype === "video/mp4" || file.mimetype === "video/3gp" || file.mimetype === "video/mov"){
            cb(null,true);
    }else{
        cb(new Error("Only jpeg,png,jpg,gif,mp4 and 3gp files are allowed !"))
    }
    }
});


const { 
    home,
    signup,
    postSignup,
    login,
    authLogin,
    instaHome,
    addNewPost,
    addNewPostPostRoute,
    deletePostRoute,
    postComment,
    showComments,
    randomPostUploadByRandomUser,
    findUserByInstaId,
    logoutFunction,
    notificationFunction,
    userProfileFunction,
    statusFunction,
    uploadStatusByUser,
    statusDetails,
    destroyStatus,
    statusCommentByUser,
    randomPostReview,
    threadFunction,
    commentNotification,
    networkIssueFunction
    
    
} = require("../controllers/userControllers");



router.get("/",home);

router.get("/api/user/signup",signup);


// singup post route 
router.post("/api/user/signup",postSignup);


router.get("/api/user/login",login);


// login post route
// use passport.js -> node js and node js like web application and mobile applicationd authentication fast and secure
router.post("/api/user/login",passport.authenticate("local",{failureRedirect:"/api/user/login",failureFlash:true,failureMessage:"Something went wrong !"}),authLogin);

// home page route
router.get("/api/user/instagram/home",isLoggedIn,instaHome);


// add new post (get route)
router.get("/api/user/addnewpost",isLoggedIn,addNewPost);


// add new post (post route)
router.post("/api/user/instagram/uploadpost",isLoggedIn,upload.single("image"),addNewPostPostRoute);


// delete post route
router.delete("/api/user/deletepost/:id",isLoggedIn,deletePostRoute);


router.post("/api/user/insta/comment/:id",isLoggedIn,postComment);




router.get("/api/user/instagram/showcomments/:id",isLoggedIn,showComments);




router.get("/api/user/instagram/search",isLoggedIn,randomPostUploadByRandomUser);


router.get("/api/user/instagram/searchquery",isLoggedIn,findUserByInstaId);

router.get("/api/user/instagram/logout",logoutFunction);


router.get("/api/user/instagram/user/notification",isLoggedIn,notificationFunction);



router.get("/api/user/instagram/profile/:id",isLoggedIn,userProfileFunction);


// user status

router.get("/api/user/status",isLoggedIn,statusFunction);


router.post("/api/user/status/uploadstatus",isLoggedIn,upload.single("status"),uploadStatusByUser);


router.get("/api/user/instagram/show/status/:statusId/:userId",isLoggedIn,statusDetails);


// delete currUser status
router.delete("/api/user/instagram/user/status/:id",isLoggedIn,destroyStatus);


// status comment by user

router.post("/api/user/status/comment/status/:statusCommentId/:statusOwnerId/:currUserId",isLoggedIn,statusCommentByUser);


router.post("/api/user/instagram/comment/randomPost/:postLikeId/:currUserId",isLoggedIn,randomPostReview);



router.post("/api/user/instagram/notification/comment/randomPost/:postLikeId/:currUserId",isLoggedIn,commentNotification);


router.get("/api/user/instagram/setting",isLoggedIn,(req,res)=>{
    try{
         res.render("setting.ejs");
    }catch(err){
        next(err);
    }
});



router.get("/api/user/instagram/networkissue/connectionproblem/:id",isLoggedIn,networkIssueFunction);




router.get("/api/user/instagram/post/:id",isLoggedIn,async (req,res,next)=>{
     try{
        const {id} = req.params;
        const postData = await Post.findById(id).populate("owner");
    
        res.render("showOtherStatus.ejs",{postData});
     }catch(err){
        next(err);
     }
});

router.post("/api/user/instagram/randompost/feedback/:contentId/:userId",isLoggedIn,async (req,res,next)=>{
    try{
      const {contentId,userId} = req.params;
      const {userfeedback} = req.body;
      
      const postData = await Post.findById(contentId);
      const currUserData = await User.findById(userId);
      
      const commentData = new Comment({
            usercomment:userfeedback,
            commentowner:currUserData,
            post:postData
         }) 
              
       await commentData.save();
      res.status(201).redirect(`/api/user/instagram/post/${contentId}`);
    }catch(err){
        next(err)
    }
});


router.post("/api/user/instagram/usercollection/:contentId/:userId",isLoggedIn,async (req,res,next)=>{
    try{
        const {contentId,userId} = req.params;
        const {usersavedcollection} = req.body;
        const postData = await Post.findById(contentId);

        const myCollection = new Collection({
            usercollection:postData,
        })
         myCollection.collectionowner=userId
         await myCollection.save();
         
        
         if(req.originalUrl === "/api/user/instgram/home"){
            res.status(200).redirect("/api/user/instagram/home");
         }

         if(req.originalUrl === "/api/user/instagram/reels"){
            res.status(200).redirect("/api/user/instagram/reels");
         }
         res.status(200).redirect("/api/user/instagram/home");
    }catch(err){
        next(err)
    }
});


router.get("/api/user/instagram/mycollections",isLoggedIn,async (req,res,next)=>{
    try{
     const myCollections = await Collection.find({}).populate("usercollection").populate("collectionowner").sort({createdAt:-1});
    
     res.render("userCollection.ejs",{myCollections});
    }catch(err){
        next(err)
    }
});

router.get("/api/user/instagram/reels",isLoggedIn,async (req,res,next)=>{
    try{
     const allPosts = await Post.find({}).populate("owner").sort({createdAt:-1});
     res.render("instagramReels.ejs",{allPosts});
    }catch(err){
        next(err)
    }
});


// following request route
router.post("/api/user/instagram/following/request/:to/:from",isLoggedIn,async (req,res,next)=>{
    try{
        const {to,from} = req.params;
        const sendTo = await User.findById(to);
        const sendFrom = await User.findById(from);
        const {following} = req.body;
        const isFollowingRequest = new Follow({
           to:sendTo,
           from:sendFrom,
           whatRequest:following,
        });

        await isFollowingRequest.save();
        res.status(200).redirect("/api/user/instagram/home")
       
    }catch(err){
        next(err);
    }
});


router.post("/api/user/instagram/threads/allow/:id",isLoggedIn,threadFunction);

module.exports={
    router
};