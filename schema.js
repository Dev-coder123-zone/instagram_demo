const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

async function dbConnection(){
    await mongoose.connect("mongodb://127.0.0.1:27017/instaappdb")
}


dbConnection()
.then(()=>{
    console.log("Insta db connection successfull")
})
.catch(()=>{
    console.log("Insta db connection failed")
})

const userSchema = new mongoose.Schema({
    username:{
        type:String
    },
    email:{
        type:String
    }
})

userSchema.plugin(passportLocalMongoose.default);

const User = mongoose.model("User",userSchema);

module.exports={
    User
}


