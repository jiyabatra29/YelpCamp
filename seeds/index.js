
const mongoose=require('mongoose');
const cities = require('./cities');
const Campground=require('../models/campground')
const {places,descriptors}=require('./seedHelpers');


mongoose.connect('mongodb://127.0.0.1:27017/yelp-camp');

const db=mongoose.connection;
db.on('error',console.error.bind(console,"connection error:"));
db.once('open',()=>{
    console.log("Database Connected!");
});

const sample=(array)=>array[Math.floor(Math.random()*array.length)];


const seedDB = async () => {
    await Campground.deleteMany({});
    for (let i = 0; i < 300; i++) {
        const random1000 = Math.floor(Math.random() * 1000);
        const price=Math.floor(Math.random()*20)+10;
        const camp = new Campground({
            author:'687a467fa7785ff959b413c8',
            location: `${cities[random1000].city}, ${cities[random1000].state}`,
            title: `${sample(descriptors)} ${sample(places)}`,
            images:[{
                url: 'https://res.cloudinary.com/dkp0k848u/image/upload/v1752951329/YelpCamp/wo6z0sxwtbqb0p83zoxe.jpg',
                filename: 'YelpCamp/wo6z0sxwtbqb0p83zoxe'}]
,
            description:'Lorem ipsum dolor sit amet consectetur adipisicing elit. Ex unde placeat, voluptatibus, rem cupiditate qui sequi aspernatur fuga culpa a eaque aliquid deleniti molestiae voluptas, quod consequuntur perspiciatis aut atque.',
            price:price,
            // geometry:{
            //     type:'Point',
            //     coordinates:[
            //         cities[random1000].longitude,
            //         cities[random1000].latitude
            //     ]
            // }

        });
        await camp.save();
    }
}


seedDB().then(()=>{
    mongoose.connection.close();
})