const mongoose=require('mongoose');
const Review=require('./review')
const Schema=mongoose.Schema;


//adding virtual thumnail property to image schema. virtual properties can be added to schema only 
const imageSchema=new Schema({
    url:String,
    filename:String

})

imageSchema.virtual('thumbnail').get(function(){
    return this.url.replace('/upload','/upload/w_200');
})

// const opts={toJSON:{virtuals:true}}; //when we define schema as a virtual property

const CampgroundSchema=new Schema({
    title:String,
    images:[imageSchema],
    // geometry:{
    //     type:{
    //         type:String,
    //         enum:['Point'],
    //         required:true
    //     },
    //     coordinates:{
    //         type:[Number],
    //         required:true
    //     }

    // },
    price:Number,
    description:String,
    location:String,
    author:{
        type:Schema.Types.ObjectId,
        ref:'User'
    },
    reviews:[{
        type:Schema.Types.ObjectId,
        ref:'Review' //in ref we write the model name
    }],
    // opts


});


//instead of changing the whole schema we will be adding the schema of porperties as a virtual property
// CampgroundSchema.virtual('properties.popUpMarkup').get(function(){
//     return `<strong><a href="/campgrounds/${this._id}">${this.title}</a></strong>
//     <p>${this.description.substring(0,20)}....</p>`

// })

CampgroundSchema.post('findOneAndDelete',async function(doc)  //doc is the campground which is  being deleted and is passed through this middleware function
{
    if(doc){
        await Review.deleteMany({
            _id:{
                $in:doc.reviews
            }
        })

    }
}) 
module.exports=mongoose.model('Campground',CampgroundSchema);