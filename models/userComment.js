const mongoose = require("mongoose");


const commentSchema = new mongoose.Schema({
    usercomment:{
        type:String
    },
    commentowner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    post:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Post"
    }

},{timestamps:true})

commentSchema.post("",()=>{
    console.log("post middlware")
});

const Comment = mongoose.model("Comment",commentSchema);



module.exports={
    Comment
}