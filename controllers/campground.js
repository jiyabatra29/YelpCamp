const Campground= require('../models/campground');
const {cloudinary}=require('../cloudinary');
// const maptilerClient = require("@maptiler/client");
// maptilerClient.config.apiKey = process.env.MAPTILER_API_KEY;


module.exports.index=async (req,res)=>{
    const campgrounds=await Campground.find({});
    res.render('campgrounds/index',{campgrounds});
}

module.exports.renderNewForm=(req,res)=>{
    res.render('campgrounds/new');
}

module.exports.createCampground=async (req,res,next)=>{
    
    // console.log(geoData.body.features[0].geometry.coordinates); //returning the latitude and longitute
    // const geoData = await maptilerClient.geocoding.forward(req.body.campground.location, { limit: 1 });
    const campground = new Campground(req.body.campground);
    // campground.geometry = geoData.features[0].geometry;

    campground.images = req.files.map(f => ({ url: f.path, filename: f.filename }));
    campground.author=req.user._id;
    await campground.save();
    console.log(campground);
    req.flash('success','Successfully created a new campground!');
    res.redirect(`/campgrounds/${campground._id}`);
}

module.exports.showCampground=async (req,res)=>{
    const {id}=req.params;
    const  campground= await Campground.findById(id).populate({
        path:'reviews',
        populate:{
            path:'author'
        }
    
    }).populate('author');
    if(!campground){
        req.flash('error','Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    res.render('campgrounds/show',{campground});
}

module.exports.renderEditForm=async(req,res)=>{
    const {id}=req.params;
    const  campground= await Campground.findById(id);
    
    if(!campground){
        req.flash('error','Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    
    res.render('campgrounds/edit',{campground});
}

module.exports.editCampground=async (req,res)=>{
    const {id}=req.params;
    console.log(req.body);
    //req.body.campground as in form the name have campground[title]
   
    const campground=await Campground.findByIdAndUpdate(id,{...req.body.campground},{new:true});
//     const geoData = await maptilerClient.geocoding.forward(req.body.campground.location, { limit: 1 });
// campground.geometry = geoData.features[0].geometry;
    const imgs=req.files.map(f => ({ url: f.path, filename: f.filename }));
    campground.images.push(...imgs); //spreading the elements so that they are passes as separate arguments
    //pull operator is used to pull elements out of an array
    if(req.body.deleteImages){
         for(let filename of req.body.deleteImages){
         await cloudinary.uploader.destroy(filename);
    }
         await campground.updateOne({$pull:{images:{filename:{$in: req.body.deleteImages}}}});
         console.log(campground);
    }
    await campground.save();
    req.flash('success','Successfully updated the campground');
    res.redirect(`/campgrounds/${campground._id}`);
}

module.exports.deleteCampground=async(req,res)=>{
    const {id}=req.params;
    
    await Campground.findByIdAndDelete(id);
    req.flash('success','Successfully deleted campground!');
    res.redirect('/campgrounds');
}