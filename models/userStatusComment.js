const mongoose = require("mongoose");

const userStatusComment = new mongoose.Schema({
    statuscomment:{
        type:String
    },
    statuscommentid:{
          type:mongoose.Schema.Types.ObjectId,
          ref:"Status"
    },
    statusOwner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    currOwner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }
},{timestamps:true});

const StatusComment = mongoose.model("StatusComment",userStatusComment);

module.exports={
    StatusComment
};
