const mongoose = require("mongoose");


const userPost = new mongoose.Schema({
    title:{
        type:String,
    },
    image:{
        type:String,
        required:true,
        trim:true,
        
    },
    filename:{
        type:String,
        required:true,
        trim:true
    },
    owner:{
          type:mongoose.Schema.Types.ObjectId,
          ref:"User"
    },
},{timestamps:true})

const Post = mongoose.model("Post",userPost)

module.exports={
    Post
}