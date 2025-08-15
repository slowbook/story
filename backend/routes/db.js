const mongoose = require('mongoose') ;
const dotenv = require("dotenv");
dotenv.config({path : "./.env"});
mongoose.connect(process.env.MONGO_URI);

const usersc= new mongoose.Schema({
    username: String,
    password: String,
    role:{
        type : String ,
        default  : "USER"
    }
})

const User=mongoose.model('User',usersc)

const blogsc = new mongoose.Schema({
    content: String,
    authors: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    moderators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdAt: { type: Date, default: Date.now },
   
})

const Blogs=mongoose.model('Blogs',blogsc)


module.exports={
    User,Blogs
}
