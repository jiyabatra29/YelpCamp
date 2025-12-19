const cloudinary=require('cloudinary').v2;
const {CloudinaryStorage}=require('multer-storage-cloudinary');

cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_KEY,
    api_secret:process.env.CLOUDINARY_SECRET

})


//creating a new instance
const storage=new CloudinaryStorage({
    cloudinary,
    params:{
    folder:'YelpCamp', //folder where i will be storing my images
    allowedFormats:['jpeg','png','jpg']
    }
})


module.exports={
    cloudinary,
    storage
}
