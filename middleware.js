const {campgroundSchema,reviewSchema}=require('./schemas.js'); //JOI schema
const ExpressError=require('./utils/ExpressError');
const Campground = require('./models/campground');
const Review=require('./models/review');





module.exports.isLoggedIn=(req,res,next)=>{
    // console.log('Req.user..',req.user); //user info return 
    //store the url they are requesting
    
if(!req.isAuthenticated()){
        req.flash('error','You are not signed in!');
         req.session.returnTo = req.originalUrl;
        return res.redirect('/login');
    }
    next();
}

module.exports.storeReturnTo = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }
    next();
}

module.exports.validateCampground=(req,res,next)=>{
    const {error}=campgroundSchema.validate(req.body);
    if(error){
        const msg=error.details.map(el=>el.message).join(','); //when you have more than one mess and separate it will a comma
        throw new ExpressError(msg,400);
    }else{
        next();
    }
}

module.exports.isAuthor=async (req,res,next)=>{
    const {id}=req.params;
    const campground=await Campground.findById(id);
    if(!campground.author.equals(req.user._id)){
        req.flash('error',"You don't have permission to do that");
        return res.redirect(`/campgrounds/${id}`);
    }
    next();
}


module.exports.validateReview=(req,res,next)=>{
    const {error}=reviewSchema.validate(req.body);
    if(error){
        const msg=error.details.map(el=>el.message).join(','); //when you have more than one mess and separate it will a comma
        throw new ExpressError(msg,400);
    }else{
        next();
    }
}


//this middleware is written so that user can not have access to delete review or campground in any other app as postman or send a delete request through link
module.exports.isReviewAuthor=async (req,res,next)=>{
    const {id,reviewId}=req.params;
    const review=await Review.findById(reviewId);
    if(!review.author.equals(req.user._id)){
        req.flash('error',"You don't have permission to do that");
        return res.redirect(`/campgrounds/${id}/reviews`);
    }
    next();
}