const User=require('../models/user');


module.exports.renderRegister=(req,res)=>{
    res.render('users/register');
}

module.exports.register=async (req,res)=>{
    try{
    const {email,username,password}=req.body;
    const user=new User({email,username}); //taking email and username directly from body
    const registeredUser=await User.register(user,password) ;//this will be the hashed password
    req.login(registeredUser,err=>{ // so we dont have to login agaian once if we have registered
        if(err){
            return next(err); 
        }
         req.flash('success','Welcome to yelpcamp!');
    res.redirect('/campgrounds');
    }); 
    
    }
    catch(e){
        req.flash('error',e.message );
        res.redirect('/register');
    }
 
}

module.exports.renderLogin=(req,res)=>{
res.render('users/login');
}


//passport.autheniticate() is a middleware . local will match the username and password
//failureFladh will automatically flash a message for us
module.exports.login=(req,res)=>{
    req.flash('success','Welcome Back!');
    const redirectUrl = res.locals.returnTo || '/campgrounds';
    delete req.session.returnTo;
    res.redirect(redirectUrl);
}



module.exports.logout=(req, res, next) => {
    req.logout(function (err) {
        if (err) {
            return next(err);
        }
        req.flash('success', 'Goodbye!');
        res.redirect('/campgrounds');
    });
}