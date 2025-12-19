module.exports=func=>{
    return (req,res,next)=>{ //returns a function
        func(req,res,next).catch(next); //executes the function passing req,res and next

    }
}