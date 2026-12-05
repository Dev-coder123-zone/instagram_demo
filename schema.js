const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

async function dbConnection(){
    await mongoose.connect(process.env.ATLASDB_URI)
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
        type:String,
        unique:true,
        required:true
    },
    email:{
        type:String,
        unique:true,
        required:true
    },
    profileImage:{
        type:String,
    }
})

userSchema.plugin(passportLocalMongoose.default);

const User = mongoose.model("User",userSchema);

module.exports={
    User
}


