const mongoose = require("mongoose");
const {User} = require("../schema");
const passport = require("passport")
const {Status} = require("../models/userStatus")
const {Post} = require("../models/userPostSchema")
const {Comment} = require("../models/userComment")
const {Follow} = require("../models/followingModel")
const {StatusComment} = require("../models/userStatusComment")


const home = (req,res)=>{
   return res.render("home.ejs")
};


const instaHome = async (req,res,next)=>{
    try{
        const userPosts = await Post.find({}).populate("owner").sort({createdAt:-1});
        const userStatus = await Status.find({}).populate("statusOwner").sort({createdAt:-1});
         const commentData = await Comment.find({}).populate("commentowner").populate("post").sort({createdAt:-1}).limit(2);
         const followingRequests = await Follow.find({}).populate("to").populate("from").sort({createdAt:-1});
         
        return res.render("instagramHome.ejs",{userPosts,userStatus,commentData,followingRequests});
    }catch(err){
        next(err)
    }
};


const signup = (req,res)=>{
    res.render("userSignUp.ejs");
}


const postSignup = async (req,res,next)=>{
    try{
       const {username,email,password} = req.body;
       const user = new User({username,email});
       const newUser=await User.register(user,password);
       req.login(newUser,(err)=>{
        if(err){
            next(err);
        }
        return res.redirect("/api/user/instagram/home")
       });
    }catch(err){
        next(err);
    }
};

const login = (req,res)=>{
    
    res.render("userLogin.ejs")
};


const authLogin = async (req,res,next)=>{
    try{
         req.flash("success","Login successfull !");
         return res.redirect("/api/user/instagram/home")
    }catch(err){
        next(err)
    }
};


const addNewPost = (req,res)=>{
    res.render("addnewpost.ejs");
};


const addNewPostPostRoute = async (req,res,next)=>{
   try{
       const {title} = req.body;
       const {path,filename} = req.file;
    
    const userPost=new Post({
        image:path,
        filename:filename,
        title:title
    })
    
    userPost.owner=req.user;
    await userPost.save()
    req.flash("postUpload","Post added successfully !");
    
    return res.redirect("/api/user/instagram/home");
   }catch(err){
     next(err);
   }
};



const deletePostRoute = async (req,res,next)=>{
  try{
      const {id} = req.params;
      await Post.findByIdAndDelete(id);
      return res.redirect("/api/user/instagram/home");
  }catch(err){
    next(err);
  }
};

const postComment = async (req,res,next)=>{
    try{

        const {usercomment} = req.body;
        const {id} = req.params;

        const comment = new Comment({
            usercomment:usercomment
        })
        comment.commentowner=req.user;
        comment.post = id
        await comment.save();

        
       return res.redirect(`/api/user/instagram/showcomments/${id}`);

    }catch(err){
        next(err)
    }
};


const showComments = async (req,res,next)=>{
   try{
     const {id} = req.params;
     const allComments = await Comment.find({}).populate("commentowner").sort({createdAt:-1});
     const allPosts = await Post.findById(id).populate("owner");
     
     return res.render("showComment.ejs",{allComments,allPosts,id});
   }catch(err){
    next(err);
   }
};

const randomPostUploadByRandomUser = async(req,res,next)=>{
    try{
        const posts = await Post.find({}).populate("owner").sort({createdAt:-1});
        return res.render("searchPage.ejs",{posts});
    }catch(err){
        next(err)
    }
};

const findUserByInstaId = async (req,res,next)=>{
    try{
        const {searchquery} = req.query;
        const users = await User.find({username:{$regex:searchquery,$options:"i"}})
        const userId = users.map(user=>user._id);
        const posts = await Post.find({}).populate("owner").sort({createdAt:-1});
        
        return res.render("searchResults.ejs", { users,posts});
    }catch(err){
        next(err)
    }
};

const logoutFunction = (req,res,next)=>{
    req.logout((err)=>{
        if(err){
            next(err)
        }
        return res.redirect("/")
    })
};




const notificationFunction = async (req,res,next)=>{
    try{

        const commentDatas = await Comment.find({}).populate("commentowner").populate("post").sort({createdAt:-1});
        const postDatas = await Post.find({}).populate("owner");

        const followingNotifications = await Follow.find({}).populate("to").populate("from").sort({createdAt:-1});
         
        return res.render("userNotification.ejs",{postDatas,commentDatas,followingNotifications});

    }catch(err){
        next(err)
    }
};



const userProfileFunction = async (req,res,next)=>{
       try{
        let userPosts = [];
        const {id} = req.params;
        const user = await User.findById(id);
        const posts = await Post.find({}).populate("owner");
        const follow = await Follow.find({}).populate("to").populate("from");
        let followingData = [];
        for(let post of posts){
            if(post.owner._id.toString() === user._id.toString()){
                 userPosts.push(post._id);
            }
        }

        for(let followData of follow){
            if(followData.from._id.toString() === user._id.toString()){
                followingData.push(followData.to._id)

            }
        }
        console.log(followingData.length)
        
        res.render("userProfile.ejs",{user,posts,id,userPosts,followingData});

       }catch(err){
        next(err);
       }
};




const statusFunction = (req,res)=>{
    try{
        res.render("status.ejs");
    }catch(err){
        next(err)
    }
};



const uploadStatusByUser = async (req,res,next)=>{
      try{
         const {path,filename} = req.file;
         const userStatus = new Status({
            status:path,
            filename:filename
         });
         userStatus.statusOwner=req.user;
         await userStatus.save()
         return res.status(201).redirect("/api/user/instagram/home")
      }catch(err){
        next(err);
      }
};



const statusDetails = async (req,res,next)=>{
        try{
             const {statusId,userId} = req.params;
             const statusData = await Status.findById(statusId);
             const userData = await User.findById(userId);
           
             res.render("showStatus.ejs",{statusData,userData});
        }catch(err){
            next(err)
        }
};



const destroyStatus = async (req,res,next)=>{
    try{
          const {id} = req.params;
          await Status.findByIdAndDelete(id);
          res.status(200).redirect("/api/user/instagram/home");
    }catch(err){
        next(err);
    }
};





const statusCommentByUser = async (req,res,next)=>{
       try{
         const {statusCommentId,statusOwnerId,currUserId} = req.params;
         const {userstatuscomment} = req.body;
         const statusComment = new StatusComment({
           statuscomment:userstatuscomment
         });
         statusComment.statuscommentid=statusCommentId;
         statusComment.statusOwner=statusOwnerId;
         statusComment.currOwner=req.user;
         await statusComment.save();
         
         res.status(201).redirect(`/api/user/instagram/show/status/${statusCommentId}/${statusOwnerId}`);
       }catch(err){
          next(err); 
       }
};

const randomPostReview = async (req,res,next)=>{
       try{
         const {postLikeId,currUserId} = req.params;
         const {userLikeContent} = req.body;
         const currPost = await Post.findById(postLikeId);
         
         const userComments = new Comment({
            usercomment:userLikeContent,
            commentowner:currUserId,
         });
         
         userComments.post=currPost;
         
         await userComments.save();
       
         res.status(201).redirect("/api/user/instagram/home");
       }catch(err){
          next(err); 
       }
};


const threadFunction = async (req,res,next)=>{
    try{   
           const {id} = req.params;
           const {threadenable} = req.body;
           const user = await User.findById(id);
           console.log(user);
           console.log(threadenable)
           req.flash("threadMsg","Send your thread progress!")
           res.status(201).redirect("/api/user/instagram/user/notification")
    }catch(err){
        next(err)
    }
};


const commentNotification = async (req,res,next)=>{
       try{
         const {postLikeId,currUserId} = req.params;
         const {userLikeContent} = req.body;
         const currPost = await Post.findById(postLikeId);
         
         const userComments = new Comment({
            usercomment:userLikeContent,
            commentowner:currUserId,
         });
         
         userComments.post=currPost;
         
         await userComments.save();
       
         res.status(201).redirect("/api/user/instagram/user/notification");
       }catch(err){
          next(err); 
       }
};

const networkIssueFunction = (req,res)=>{
         req.flash("success","send your problem!")
         res.status(200).redirect("/api/user/instagram/setting");
}

module.exports={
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
}