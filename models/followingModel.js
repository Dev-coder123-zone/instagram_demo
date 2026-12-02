const mongoose = require("mongoose");


const followingSchema=new mongoose.Schema({
    to:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User"
    },
    from:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User"
    },
    whatRequest:{
      type:String
    }

},{timestamps:true})


const Follow = mongoose.model("Follow",followingSchema);


module.exports={
    Follow
}