if(process.env.NODE_ENV!=='production'){
    require('dotenv').config();

}

// require('dotenv').config();
console.log(process.env.secret);

const express=require('express');
const app=express();
const path=require('path');
const mongoose=require('mongoose');
const methodoverride=require('method-override');
const ExpressError=require('./utils/ExpressError');
const ejsMate=require('ejs-mate');
const session=require('express-session');
const flash=require('connect-flash');
const passport=require('passport');
const localStrategy=require('passport-local');
const User=require('./models/user');
const sanitizeV5 = require('./utils/mongoSanitizeV5.js');
const helmet=require('helmet');


const userRoutes=require('./routes/user');
const campgroundRoutes=require('./routes/campground');
const reviewRoutes=require('./routes/reviews');
const dbUrl= 'mongodb://127.0.0.1:27017/yelp-camp';

const MongoStore=require('connect-mongo');

mongoose.connect(dbUrl);

const db=mongoose.connection;
db.on('error',console.error.bind(console,"connection error:"));
db.once('open',()=>{
    console.log("Database Connected!");
});

//storing session in mongodb insetad of local memory
const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret: 'thisshouldbeabettersecret'
    }
});

store.on('error',function(e){
    console.log('Session store error',e);
})

const sessionConfig={
    store,
    name:'session', //name of our cookie
    secret:'thisshouldbeabettersecret',
    resave:false,
    saveUninitialized:true,
    cookie:{
        httpOnly:true, //cookies are only accessible over http and not through js will not be able to see our cookies
        // secure:true, //localhost is not https so this will not work on it secure only works on https
        //date.now() is in ms
        expires: Date.now()*1000*60*60*24*7,
        maxAge:1000*60*60*24*7,

    }

}
app.engine('ejs',ejsMate);
app.set('view engine','ejs');
app.set('query parser', 'extended');
app.set('views',path.join(__dirname,'views'));
app.use(express.urlencoded({extended:true}));
app.use(methodoverride('_method'));
app.use(express.static(path.join(__dirname,'public')));
app.use(session(sessionConfig)); //session is used before passport.session()
app.use(flash());
app.use(sanitizeV5({ replaceWith: '_' }));
app.use(helmet()); // it will enable all the 11 middlewares


//the scripts that we want to allow
const scriptSrcUrls = [
    "https://stackpath.bootstrapcdn.com/",
    "https://kit.fontawesome.com/",
    "https://cdnjs.cloudflare.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com/",
];
const styleSrcUrls = [
    "https://kit-free.fontawesome.com/",
    "https://stackpath.bootstrapcdn.com/",
    "https://fonts.googleapis.com/",
    "https://use.fontawesome.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com/", 
];
const connectSrcUrls = [
  
    "https://api.maptiler.com/", 
];const fontSrcUrls = [];
app.use(
    helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: [],
            connectSrc: ["'self'", ...connectSrcUrls],
            scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            workerSrc: ["'self'", "blob:"],
            objectSrc: [],
            imgSrc: [
                "'self'",
                "blob:",
                "data:",
                "https://res.cloudinary.com/dkp0k848u/", //SHOULD MATCH YOUR CLOUDINARY ACCOUNT! 
                "https://images.unsplash.com/",
                  "https://api.maptiler.com/",
            ],
            fontSrc: ["'self'", ...fontSrcUrls],
        },
    })
);

app.use(passport.initialize());  //to initialize passport
app.use(passport.session()); //for persistent login session
passport.use(new localStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser()); //how to store the user
passport.deserializeUser(User.deserializeUser()); //opposite how to get user out of the session



app.use((req, res, next) => {
    console.log(req.query);
    //sends res on every template request
    res.locals.currentUser = req.user; //returns user info
    res.locals.success = req.flash('success'); //now the success message will have access to all the templates
    res.locals.error = req.flash('error');
    next();
})




app.get('/',(req,res)=>{
    res.render('home');
})

app.get('/fakeuser',async (req,res)=>{
   const user=new User({email:'jiyabatra2907@gmail.com',username:'jiya'}); 
   const newUser=await  User.register(user,'chcken'); //assign a hash password to the user . also checks if the username is unique
   res.send(newUser) ;

})
app.use('/campgrounds',campgroundRoutes);
app.use('/campgrounds/:id/reviews',reviewRoutes);
app.use('/',userRoutes);



app.all(/(.*)/, (req, res, next) => { //this will only run if nothing matches at first
    // res.send('404!!')
    next(new ExpressError('Page Not Found!',404));
})

app.use((err,req,res,next)=>{
    // res.send("Oh no,There is an error!");
    const {statusCode=500}=err; //stat7us code will work but not message
    if(!err.message) err.message="Something went wrong"
    res.status(statusCode).render('error',{err});
})
app.listen('3000',()=>{
    console.log("Serving on Port 3000");
})

