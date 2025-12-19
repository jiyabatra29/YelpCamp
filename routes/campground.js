const express=require('express');
const router=express.Router();
const catchAsync=require('../utils/catchAsync');
const Campground = require('../models/campground');
const {isLoggedIn,isAuthor, validateCampground}=require('../middleware');
const campground=require('../controllers/campground');
const multer  = require('multer')
const {storage}=require('../cloudinary');
const upload = multer({storage })

router.route('/')
        .get(catchAsync(campground.index))
        .post(isLoggedIn,upload.array('image'),validateCampground,catchAsync(campground.createCampground));
        // .post(upload.single('image'),(req,res)=>{ //to upload a single file
        //         console.log(req.body,req.file);
        //         res.send("It worked!")

        // })
        // .post(upload.array('image'),(req,res)=>{ //to upload a single file
        //         console.log(req.body,req.files);
        //         res.send("It worked!")

        // })


router.get('/new',isLoggedIn,campground.renderNewForm)

router.route('/:id')
        .get(catchAsync(campground.showCampground))
        .put(isLoggedIn,isAuthor,upload.array('image'),validateCampground,catchAsync(campground.editCampground))
        .delete(isLoggedIn,isAuthor,catchAsync(campground.deleteCampground));


router.get('/:id/edit',isLoggedIn,isAuthor,catchAsync(campground.renderEditForm));


module.exports=router;