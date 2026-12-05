const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema({
       usercollection:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Post"
       },
       collectionowner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
       }
},{timestamps:true})


const Collection = mongoose.model("Collection",collectionSchema);

module.exports={
    Collection
}