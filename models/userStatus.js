const mongoose = require("mongoose");






const userStatusSchema = new mongoose.Schema({
     status:{
        type:String,
        required:true
     },
     title:{
      type:String
     },
     filename:{
       type:String,
       required:true,
       trim:true
     },
     statusOwner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
     }
},{timestamps:true});

const Status = mongoose.model("Status",userStatusSchema);


module.exports={
    Status
}