const mongoose=require('mongoose');
const Schema=mongoose.Schema;
const passportLocalMongoose=require('passport-local-mongoose');

const userSchema=new Schema({
    email:{
        type:String,
        required:true,
        unique:true
    }
})

userSchema.plugin(passportLocalMongoose); //it will add username and password field to my schema

module.exports=mongoose.model('User',userSchema); 

//passport-local-mongoose will add username, hash and salt filed to store the username, the hashed password and the salt