if(process.env.NODE_ENV !== "production"){
    require("dotenv").config();
};

const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;
const path = require("path");
const passport = require("passport");
const localStrategy = require("passport-local");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const {User} = require("./schema");
const methodOverride = require("method-override")
const flash = require("connect-flash");
const multer = require("multer");


// a mongodb session store for storing session data in the database 
const store = MongoStore.create({
    mongoUrl:process.env.ATLASDB_URI,
    crypto:{
        secret:process.env.SESSION_SECRET_KEY
    },
    touchAfter:24*3600
});

store.on("error",function(err){
    console.log("Session store error",err)
});

const {
    router
} = require("./routes/userRoutes");


// session base authetication and authorization because it is fast and secure
app.use(session({
    store:store,
    secret:process.env.SESSION_SECRET_KEY ,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true
    }
}));


// authetication and authorization process.
// authentication is the process of verifying user who someone is.
// authorization is the process of a user what can access a file , folder, image and etc.
app.use(passport.initialize());
app.use(passport.session())
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static("public"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());

// method-overide 
// browser only know get request 
//so we can use method-override to override the method like post to PATCH,PUT,DELETE and etc.
app.use(methodOverride("_method"));

// connect flash for flash messages
app.use(flash());



app.use(router);



// error handler for wrong code (refrenceError), variable and function not found 
app.use((err,req,res,next)=>{
    res.status(500).send(`<h2>${err.message}</h2>`);
});


// error handler for wrong path and wrong url (not found)
app.use((req,res,next)=>{
    res.status(404).send("<h2>Page not found!</h2>")
});


app.listen(PORT || 3000,()=>{
    console.log(`server running on http://localhost:${PORT}`)
});

module.exports=app;