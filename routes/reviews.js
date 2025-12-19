const express=require('express');
const router=express.Router({mergeParams:true}); //express.Router separates the params in reviews.js file and app.js file
const catchAsync=require('../utils/catchAsync');
const ExpressError=require('../utils/ExpressError');
const Review=require('../models/review');
const Campground = require('../models/campground');
const {reviewSchema}=require('../schemas.js');
const {validateReview, isLoggedIn, isReviewAuthor}=require('../middleware');
const reviews=require('../controllers/review');







router.post('/',isLoggedIn,validateReview,catchAsync(reviews.createReview));

router.delete('/:reviewId',isLoggedIn,isReviewAuthor, catchAsync(reviews.deleteReview))

module.exports=router;